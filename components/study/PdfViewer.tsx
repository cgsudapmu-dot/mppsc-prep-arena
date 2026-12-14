'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PdfViewerProps {
  proxyUrl: string;
  title: string;
}

export function PdfViewer({ proxyUrl, title }: PdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let loadingTask: import('pdfjs-dist').PDFDocumentLoadingTask | null = null;

    async function renderPdf() {
      setLoading(true);
      setError(false);
      setNumPages(0);

      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        loadingTask = pdfjsLib.getDocument({ url: proxyUrl });
        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy();
          return;
        }

        setNumPages(pdfDoc.numPages);
        const container = containerRef.current;
        if (!container) return;

        container.innerHTML = '';
        const containerWidth = Math.max(container.clientWidth - 24, 260);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          const unscaledViewport = page.getViewport({ scale: 1 });
          const fitScale = (containerWidth / unscaledViewport.width) * scale;
          const viewport = page.getViewport({ scale: fitScale });

          const wrapper = document.createElement('div');
          wrapper.className = 'mb-3 flex flex-col items-center';

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.className = 'rounded-md bg-white shadow-sm';

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          }

          const badge = document.createElement('span');
          badge.className = 'mt-1 text-[10px] text-[var(--color-text-muted)]';
          badge.textContent = `Page ${pageNum} of ${pdfDoc.numPages}`;

          wrapper.appendChild(canvas);
          wrapper.appendChild(badge);
          container.appendChild(wrapper);
        }

        if (!cancelled) setLoading(false);
      } catch {
        if (!cancelled) {
          setError(true);
          setLoading(false);
        }
      }
    }

    renderPdf();

    return () => {
      cancelled = true;
      if (loadingTask) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [proxyUrl, scale]);

  if (error) {
    return (
      <div className="h-[68vh] sm:h-[75vh] w-full overflow-auto overscroll-contain rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)]">
        <iframe src={proxyUrl} title={title} className="h-full w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-1.5 text-xs">
        <span className="font-medium text-[var(--color-text-secondary)]">
          {numPages > 0 ? `${numPages} pages` : 'Loading PDF...'}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setScale((s) => Math.max(0.7, +(s - 0.15).toFixed(2)))}
            aria-label="Zoom out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[3rem] text-center text-[11px] font-medium">
            {Math.round(scale * 100)}%
          </span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 w-7 p-0"
            onClick={() => setScale((s) => Math.min(2, +(s + 0.15).toFixed(2)))}
            aria-label="Zoom in"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div
        className="relative h-[64vh] sm:h-[72vh] w-full overflow-y-auto overscroll-contain touch-pan-y rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {loading && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs text-[var(--color-text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--color-accent)]" />
            <span>Rendering pages...</span>
          </div>
        )}
        <div ref={containerRef} className="w-full" />
      </div>
    </div>
  );
}
