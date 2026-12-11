import {
  addContextDocument,
  createContextSet,
  deleteContextDocument,
  deleteContextSet,
  estimateTokens,
  listContextSets,
  listDocumentsInSet,
  renameContextSet,
  updateContextDocument,
} from '../shared/contextDb';
import type { ContextDeliveryMode, ContextDocument, ContextSet } from '../shared/types';
import {
  base64ToPdfBlob,
  buildTextNoteDraft,
  parseImportedContextSetJson,
  parseUploadedFile,
  serializeContextSetForExport,
} from './parsers';

export interface ContextManagerCallbacks {
  onActiveSetChange: (setId: string | null) => Promise<void>;
  getTokenBudget: () => number;
}

function $<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing element #${id}`);
  }
  return el as T;
}

function formatNumber(n: number): string {
  return n.toLocaleString('pl-PL');
}

function triggerJsonDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export class ContextManagerUI {
  private sets: ContextSet[] = [];
  private activeSetId: string | null = null;
  private documents: ContextDocument[] = [];
  private expandedPreviewDocIds = new Set<string>();
  private callbacks: ContextManagerCallbacks;

  constructor(callbacks: ContextManagerCallbacks) {
    this.callbacks = callbacks;
  }

  public async init(initialActiveSetId: string | null): Promise<void> {
    this.activeSetId = initialActiveSetId;
    this.bindEvents();
    await this.reloadSets();
  }

  public getActiveSetId(): string | null {
    return this.activeSetId;
  }

  public refreshSummary(): void {
    this.renderSummary();
  }

  private setStatus(text: string, type: 'info' | 'ok' | 'err' = 'info'): void {
    const el = $<HTMLElement>('contextStatus');
    el.textContent = text;
    el.className = 'status-inline';
    if (type === 'ok') el.classList.add('status-ok');
    if (type === 'err') el.classList.add('status-err');
  }

  private async reloadSets(): Promise<void> {
    this.sets = await listContextSets();
    if (this.activeSetId && !this.sets.some((s) => s.id === this.activeSetId)) {
      this.activeSetId = null;
      await this.callbacks.onActiveSetChange(null);
    }
    this.renderSetSelect();
    await this.reloadDocuments();
  }

  private renderSetSelect(): void {
    const select = $<HTMLSelectElement>('activeContextSetSelect');
    select.replaceChildren();

    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = '— Brak aktywnego kontekstu —';
    select.appendChild(noneOpt);

    for (const set of this.sets) {
      const opt = document.createElement('option');
      opt.value = set.id;
      opt.textContent = set.name;
      select.appendChild(opt);
    }

    select.value = this.activeSetId ?? '';

    const hasSet = Boolean(this.activeSetId);
    $<HTMLButtonElement>('renameContextSetBtn').disabled = !hasSet;
    $<HTMLButtonElement>('deleteContextSetBtn').disabled = !hasSet;
    $<HTMLButtonElement>('exportContextSetBtn').disabled = !hasSet;
    $<HTMLElement>('contextWorkspace').classList.toggle('hidden', !hasSet);
  }

  private async reloadDocuments(): Promise<void> {
    if (!this.activeSetId) {
      this.documents = [];
      this.renderDocuments();
      return;
    }
    this.documents = await listDocumentsInSet(this.activeSetId);
    this.renderDocuments();
  }

  private renderSummary(): void {
    const summaryEl = $<HTMLElement>('contextSetSummary');
    if (!this.activeSetId) {
      summaryEl.textContent = '';
      return;
    }

    const enabledDocs = this.documents.filter((d) => d.enabled);
    const isActiveVisualPdf = (d: ContextDocument) =>
      d.kind === 'pdf' &&
      d.deliveryMode === 'gemini-file' &&
      Boolean(d.pdfBlob && d.pdfBlob.size > 0);
    const textTokens = enabledDocs
      .filter((d) => !isActiveVisualPdf(d))
      .reduce((acc, d) => acc + d.estimatedTokens, 0);
    const visualPdfCount = enabledDocs.filter(isActiveVisualPdf).length;

    const budget = this.callbacks.getTokenBudget();
    const modeNote =
      textTokens > budget
        ? `powyżej limitu ${formatNumber(budget)} — aktywna selekcja BM25`
        : `mieści się w pełnym prefiksie (limit ${formatNumber(budget)})`;

    const parts = [
      `Aktywne materiały: ${enabledDocs.length}/${this.documents.length}`,
      `Tekst: ~${formatNumber(textTokens)} tok. (${modeNote})`,
    ];
    if (visualPdfCount > 0) {
      parts.push(`Pełne PDF (Gemini): ${visualPdfCount}`);
    }

    summaryEl.textContent = parts.join(' · ');
  }

  private renderDocuments(): void {
    this.renderSummary();
    const listEl = $<HTMLElement>('contextDocsList');
    listEl.replaceChildren();

    if (this.documents.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'hint';
      empty.textContent =
        'Ten zestaw jest jeszcze pusty. Przeciągnij powyżej pliki PDF / PPTX / TXT lub dodaj notatkę tekstową.';
      listEl.appendChild(empty);
      return;
    }

    for (const doc of this.documents) {
      const card = document.createElement('div');
      card.className = 'doc-item';

      const topRow = document.createElement('div');
      topRow.className = 'doc-row';

      const left = document.createElement('label');
      left.className = 'doc-title-wrap';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = doc.enabled;
      checkbox.addEventListener('change', async () => {
        const updated: ContextDocument = { ...doc, enabled: checkbox.checked };
        await updateContextDocument(updated);
        await this.reloadDocuments();
      });

      const titleBlock = document.createElement('div');
      const titleLine = document.createElement('div');
      titleLine.className = 'doc-name-line';

      const nameSpan = document.createElement('strong');
      nameSpan.textContent = doc.name;
      titleLine.appendChild(nameSpan);

      const kindBadge = document.createElement('span');
      kindBadge.className = 'doc-badge';
      kindBadge.textContent = doc.kind.toUpperCase();
      titleLine.appendChild(kindBadge);

      if (doc.isLikelyScan) {
        const scanBadge = document.createElement('span');
        scanBadge.className = 'doc-badge warn';
        scanBadge.textContent = 'Wykryto skan';
        titleLine.appendChild(scanBadge);
      }

      const hasValidPdfBlob = doc.kind === 'pdf' && Boolean(doc.pdfBlob && doc.pdfBlob.size > 0);
      if (doc.kind === 'pdf' && !hasValidPdfBlob) {
        const missingPdfBadge = document.createElement('span');
        missingPdfBadge.className = 'doc-badge warn';
        missingPdfBadge.textContent = 'Brak danych PDF — wgraj ponownie';
        titleLine.appendChild(missingPdfBadge);
      }

      const metaLine = document.createElement('div');
      metaLine.className = 'item-desc';
      const unitLabel = doc.kind === 'pptx' ? 'slajdów' : doc.kind === 'pdf' ? 'stron z tekstem' : 'sekcji';
      metaLine.textContent = `${doc.chunks.length} ${unitLabel} · ~${formatNumber(
        doc.estimatedTokens,
      )} tokenów`;

      titleBlock.append(titleLine, metaLine);
      left.append(checkbox, titleBlock);

      const controls = document.createElement('div');
      controls.className = 'doc-controls';

      if (doc.kind === 'pdf') {
        const modeSelect = document.createElement('select');
        modeSelect.className = 'doc-mode-select';
        modeSelect.title = 'Sposób przekazywania PDF do AI';

        const textOpt = document.createElement('option');
        textOpt.value = 'text';
        textOpt.textContent = 'Ekstrakcja tekstu';

        const visualOpt = document.createElement('option');
        visualOpt.value = 'gemini-file';
        visualOpt.textContent = 'Pełny PDF (Gemini)';
        visualOpt.disabled = !hasValidPdfBlob;

        modeSelect.append(textOpt, visualOpt);
        modeSelect.value = doc.deliveryMode;
        modeSelect.addEventListener('change', async () => {
          const updated: ContextDocument = {
            ...doc,
            deliveryMode: modeSelect.value as ContextDeliveryMode,
          };
          await updateContextDocument(updated);
          await this.reloadDocuments();
        });
        controls.appendChild(modeSelect);
      }

      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'btn-ghost';
      const isExpanded = this.expandedPreviewDocIds.has(doc.id);
      previewBtn.textContent = isExpanded ? 'Ukryj tekst' : 'Podgląd';
      previewBtn.addEventListener('click', () => {
        if (this.expandedPreviewDocIds.has(doc.id)) {
          this.expandedPreviewDocIds.delete(doc.id);
        } else {
          this.expandedPreviewDocIds.add(doc.id);
        }
        this.renderDocuments();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'btn-ghost danger-text';
      deleteBtn.textContent = 'Usuń';
      deleteBtn.addEventListener('click', async () => {
        await deleteContextDocument(doc.id);
        this.expandedPreviewDocIds.delete(doc.id);
        await this.reloadDocuments();
      });

      controls.append(previewBtn, deleteBtn);
      topRow.append(left, controls);
      card.appendChild(topRow);

      if (isExpanded) {
        const preview = document.createElement('pre');
        preview.className = 'doc-preview';
        const sample = doc.chunks
          .slice(0, 6)
          .map((c) => `[${c.label}]\n${c.text}`)
          .join('\n\n---\n\n');
        preview.textContent = sample
          ? `${sample}${doc.chunks.length > 6 ? `\n\n... (+${doc.chunks.length - 6} kolejnych)` : ''}`
          : '(Brak wyekstrahowanego tekstu — jeśli to skan PDF, użyj trybu „Pełny PDF (Gemini)”.)';
        card.appendChild(preview);
      }

      listEl.appendChild(card);
    }
  }

  private async handleFiles(fileList: FileList | File[]): Promise<void> {
    if (!this.activeSetId) {
      this.setStatus('Najpierw utwórz lub wybierz przedmiot.', 'err');
      return;
    }

    const files = Array.from(fileList);
    if (files.length === 0) return;

    let added = 0;
    const errors: string[] = [];

    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      this.setStatus(`Przetwarzanie (${i + 1}/${files.length}): ${file.name}...`);
      try {
        const draft = await parseUploadedFile(file);
        await addContextDocument({
          setId: this.activeSetId,
          enabled: true,
          ...draft,
        });
        added += 1;
      } catch (err) {
        errors.push(err instanceof Error ? err.message : `Błąd pliku ${file.name}`);
      }
    }

    await this.reloadDocuments();

    if (errors.length > 0) {
      this.setStatus(`Dodano ${added}/${files.length}. Błędy: ${errors[0]}`, 'err');
    } else {
      this.setStatus(`Dodano ${added} plik(i) do aktywnego przedmiotu.`, 'ok');
    }
  }

  private bindEvents(): void {
    const select = $<HTMLSelectElement>('activeContextSetSelect');
    select.addEventListener('change', async () => {
      this.activeSetId = select.value || null;
      this.expandedPreviewDocIds.clear();
      this.renderSetSelect();
      await this.reloadDocuments();
      await this.callbacks.onActiveSetChange(this.activeSetId);
    });

    $<HTMLButtonElement>('newContextSetBtn').addEventListener('click', async () => {
      const name = window.prompt('Nazwa nowego przedmiotu / zestawu wykładów:', 'Sieci komputerowe');
      if (!name || !name.trim()) return;
      const created = await createContextSet(name.trim());
      this.activeSetId = created.id;
      await this.reloadSets();
      await this.callbacks.onActiveSetChange(created.id);
      this.setStatus(`Utworzono zestaw „${created.name}”.`, 'ok');
    });

    $<HTMLButtonElement>('renameContextSetBtn').addEventListener('click', async () => {
      if (!this.activeSetId) return;
      const current = this.sets.find((s) => s.id === this.activeSetId);
      const nextName = window.prompt('Nowa nazwa zestawu:', current?.name ?? '');
      if (!nextName || !nextName.trim()) return;
      await renameContextSet(this.activeSetId, nextName.trim());
      await this.reloadSets();
      this.setStatus('Zmieniono nazwę zestawu.', 'ok');
    });

    $<HTMLButtonElement>('deleteContextSetBtn').addEventListener('click', async () => {
      if (!this.activeSetId) return;
      const current = this.sets.find((s) => s.id === this.activeSetId);
      if (!window.confirm(`Usunąć zestaw „${current?.name ?? ''}” wraz ze wszystkimi jego plikami?`)) {
        return;
      }
      await deleteContextSet(this.activeSetId);
      this.activeSetId = null;
      await this.reloadSets();
      await this.callbacks.onActiveSetChange(null);
      this.setStatus('Usunięto zestaw.', 'ok');
    });

    $<HTMLButtonElement>('exportContextSetBtn').addEventListener('click', async () => {
      if (!this.activeSetId) return;
      const current = this.sets.find((s) => s.id === this.activeSetId);
      if (!current) return;
      this.setStatus('Eksportowanie zestawu...');
      try {
        const json = await serializeContextSetForExport(current, this.documents);
        const safeName = current.name
          .toLowerCase()
          .replace(/[^a-z0-9ąćęłńóśźż_-]+/gi, '-')
          .replace(/^-+|-+$/g, '');
        triggerJsonDownload(`kontekst-${safeName || 'zestaw'}.json`, json);
        this.setStatus(`Wyeksportowano zestaw „${current.name}”.`, 'ok');
      } catch (err) {
        this.setStatus(err instanceof Error ? err.message : 'Błąd eksportu.', 'err');
      }
    });

    const importInput = $<HTMLInputElement>('importContextFileInput');
    $<HTMLButtonElement>('importContextSetBtn').addEventListener('click', () => {
      importInput.value = '';
      importInput.click();
    });

    importInput.addEventListener('change', async () => {
      const file = importInput.files?.[0];
      if (!file) return;
      this.setStatus('Importowanie zestawu...');
      try {
        const imported = parseImportedContextSetJson(await file.text());
        const createdSet = await createContextSet(imported.set.name);

        for (const doc of imported.documents) {
          const totalChars = doc.chunks.reduce((sum, c) => sum + c.text.length, 0);
          await addContextDocument({
            setId: createdSet.id,
            name: doc.name,
            kind: doc.kind,
            enabled: doc.enabled,
            deliveryMode: doc.deliveryMode,
            chunks: doc.chunks,
            totalChars,
            estimatedTokens: estimateTokens(totalChars),
            isLikelyScan: Boolean(doc.isLikelyScan),
            ...(doc.pdfBase64 ? { pdfBlob: base64ToPdfBlob(doc.pdfBase64) } : {}),
          });
        }

        this.activeSetId = createdSet.id;
        await this.reloadSets();
        await this.callbacks.onActiveSetChange(createdSet.id);
        this.setStatus(
          `Zaimportowano „${createdSet.name}” (${imported.documents.length} materiałów).`,
          'ok',
        );
      } catch (err) {
        this.setStatus(err instanceof Error ? err.message : 'Błąd importu zestawu.', 'err');
      }
    });

    const fileInput = $<HTMLInputElement>('contextFileInput');
    const dropZone = $<HTMLElement>('contextDropZone');

    dropZone.addEventListener('click', () => {
      fileInput.value = '';
      fileInput.click();
    });

    fileInput.addEventListener('change', () => {
      if (fileInput.files?.length) {
        void this.handleFiles(fileInput.files);
      }
    });

    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
      if (e.dataTransfer?.files?.length) {
        void this.handleFiles(e.dataTransfer.files);
      }
    });

    $<HTMLButtonElement>('addTextNoteBtn').addEventListener('click', async () => {
      if (!this.activeSetId) return;
      const titleInput = $<HTMLInputElement>('textNoteTitle');
      const contentInput = $<HTMLTextAreaElement>('textNoteContent');
      const content = contentInput.value.trim();
      if (!content) {
        this.setStatus('Wpisz treść notatki przed dodaniem.', 'err');
        return;
      }

      const draft = buildTextNoteDraft(titleInput.value || 'Notatka', content);
      await addContextDocument({
        setId: this.activeSetId,
        enabled: true,
        ...draft,
      });

      titleInput.value = '';
      contentInput.value = '';
      await this.reloadDocuments();
      this.setStatus(`Dodano notatkę „${draft.name}”.`, 'ok');
    });
  }
}
