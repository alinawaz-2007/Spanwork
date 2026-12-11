import React, { useRef, useState } from 'react';
import { ImagePlus, PenTool, RotateCcw, Trash2, Upload } from 'lucide-react';
import { LIMITS } from '../lib/forumService';

export interface DiagramPayload {
  kind: 'uploaded_image' | 'sketch_svg';
  dataUrl: string;
  caption: string;
}

interface DiagramElement {
  id: string;
  type: 'beam' | 'pin' | 'roller' | 'load' | 'udl' | 'moment';
  x: number;
  y: number;
  label: string;
}

interface DiagramUploaderProps {
  value: DiagramPayload | null;
  onChange: (next: DiagramPayload | null) => void;
}

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxW = 920;
        const maxH = 620;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas compression unavailable.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        let quality = 0.78;
        let out = canvas.toDataURL('image/jpeg', quality);
        while (out.length > 155000 && quality > 0.32) {
          quality -= 0.12;
          out = canvas.toDataURL('image/jpeg', quality);
        }
        if (out.length > LIMITS.DIAGRAM_MAX) {
          reject(new Error('Compressed image still exceeds 180 KB limit. Try a smaller image.'));
          return;
        }
        resolve(out);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function buildSvgDataUrl(elements: DiagramElement[]): string {
  const parts = elements
    .map((el) => {
      if (el.type === 'beam') {
        return `<g><rect x="${el.x}" y="${el.y - 6}" width="240" height="12" fill="#E2E8F0" stroke="#0F172A" stroke-width="2"/><text x="${el.x + 120}" y="${el.y + 24}" font-family="monospace" font-size="11" text-anchor="middle" fill="#334155">${escapeXml(el.label)}</text></g>`;
      }
      if (el.type === 'pin') {
        return `<g><polygon points="${el.x},${el.y} ${el.x - 10},${el.y + 18} ${el.x + 10},${el.y + 18}" fill="#CBD5E1" stroke="#0F172A" stroke-width="2"/><text x="${el.x}" y="${el.y + 33}" font-family="monospace" font-size="11" text-anchor="middle" fill="#0F172A">${escapeXml(el.label)}</text></g>`;
      }
      if (el.type === 'roller') {
        return `<g><circle cx="${el.x}" cy="${el.y + 10}" r="8" fill="#CBD5E1" stroke="#0F172A" stroke-width="2"/><line x1="${el.x - 14}" y1="${el.y + 20}" x2="${el.x + 14}" y2="${el.y + 20}" stroke="#0F172A" stroke-width="2"/><text x="${el.x}" y="${el.y + 34}" font-family="monospace" font-size="11" text-anchor="middle" fill="#0F172A">${escapeXml(el.label)}</text></g>`;
      }
      if (el.type === 'load') {
        return `<g><line x1="${el.x}" y1="${el.y - 46}" x2="${el.x}" y2="${el.y - 8}" stroke="#0284C7" stroke-width="2.5"/><polygon points="${el.x},${el.y - 6} ${el.x - 5},${el.y - 16} ${el.x + 5},${el.y - 16}" fill="#0284C7"/><text x="${el.x}" y="${el.y - 52}" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#0284C7">${escapeXml(el.label)}</text></g>`;
      }
      if (el.type === 'udl') {
        const arrows = [0, 30, 60, 90, 120]
          .map(
            (dx) =>
              `<line x1="${el.x + dx}" y1="${el.y - 34}" x2="${el.x + dx}" y2="${el.y - 8}" stroke="#0284C7" stroke-width="1.6"/>`,
          )
          .join('');
        return `<g><rect x="${el.x}" y="${el.y - 34}" width="120" height="24" fill="rgba(2,132,199,0.08)" stroke="#0284C7" stroke-width="1.5"/>${arrows}<text x="${el.x + 60}" y="${el.y - 40}" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#0284C7">${escapeXml(el.label)}</text></g>`;
      }
      return `<g><path d="M ${el.x - 14} ${el.y - 14} A 18 18 0 1 1 ${el.x + 14} ${el.y + 14}" fill="none" stroke="#D97706" stroke-width="2.2"/><text x="${el.x}" y="${el.y - 24}" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle" fill="#D97706">${escapeXml(el.label)}</text></g>`;
    })
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 220" width="560" height="220"><rect width="560" height="220" fill="#F8FAFC"/><g stroke="#E2E8F0" stroke-width="1"><line x1="0" y1="55" x2="560" y2="55"/><line x1="0" y1="110" x2="560" y2="110"/><line x1="0" y1="165" x2="560" y2="165"/><line x1="140" y1="0" x2="140" y2="220"/><line x1="280" y1="0" x2="280" y2="220"/><line x1="420" y1="0" x2="420" y2="220"/></g>${parts}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function escapeXml(text: string): string {
  return text.replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '&':
        return '&amp;';
      case "'":
        return '&apos;';
      default:
        return '&quot;';
    }
  });
}

const DEFAULT_SKETCH: DiagramElement[] = [
  { id: 'e1', type: 'beam', x: 160, y: 120, label: 'L = 6.0 m' },
  { id: 'e2', type: 'pin', x: 160, y: 126, label: 'Pin A' },
  { id: 'e3', type: 'roller', x: 400, y: 126, label: 'Roller B' },
  { id: 'e4', type: 'load', x: 280, y: 114, label: 'P = 20 kN' },
];

export const DiagramUploader: React.FC<DiagramUploaderProps> = ({ value, onChange }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'upload' | 'sketch'>('upload');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [caption, setCaption] = useState(value?.caption || '');
  const [sketchTool, setSketchTool] = useState<DiagramElement['type']>('load');
  const [sketchLabel, setSketchLabel] = useState('P = 15 kN');
  const [elements, setElements] = useState<DiagramElement[]>(DEFAULT_SKETCH);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange({
        kind: 'uploaded_image',
        dataUrl,
        caption: caption.trim() || file.name.replace(/\.[^.]+$/, ''),
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to process diagram image.');
    }
  };

  const handleSvgCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 560);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 220);
    const nextElements: DiagramElement[] = [
      ...elements,
      {
        id: `el_${Date.now()}`,
        type: sketchTool,
        x,
        y,
        label: sketchLabel.trim() || sketchTool.toUpperCase(),
      },
    ];
    setElements(nextElements);
    onChange({
      kind: 'sketch_svg',
      dataUrl: buildSvgDataUrl(nextElements),
      caption: caption.trim() || 'Free-Body Diagram Sketch',
    });
  };

  const applySketch = (nextElements: DiagramElement[]) => {
    setElements(nextElements);
    onChange({
      kind: 'sketch_svg',
      dataUrl: buildSvgDataUrl(nextElements),
      caption: caption.trim() || 'Free-Body Diagram Sketch',
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700">
          Engineering Diagram Attachment (Optional)
        </span>
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'upload'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Upload Image
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sketch');
              if (!value || value.kind !== 'sketch_svg') {
                applySketch(elements);
              }
            }}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'sketch'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sketch FBD
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div className="space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:border-[#0284C7] hover:text-[#0284C7] transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              Select PNG / JPG Diagram
            </button>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  if (fileRef.current) fileRef.current.value = '';
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 transition-colors whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Hand-drawn notes, AutoCAD screenshots, or Mohr’s circle scans are automatically compressed to fit cleanly.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['beam', 'Beam'],
                ['pin', 'Pin'],
                ['roller', 'Roller'],
                ['load', 'Point Load'],
                ['udl', 'UDL'],
                ['moment', 'Moment'],
              ] as const
            ).map(([tool, label]) => (
              <button
                key={tool}
                type="button"
                onClick={() => {
                  setSketchTool(tool);
                  if (tool === 'beam') setSketchLabel('L = 6 m');
                  if (tool === 'pin') setSketchLabel('Pin A');
                  if (tool === 'roller') setSketchLabel('Roller B');
                  if (tool === 'load') setSketchLabel('P = 20 kN');
                  if (tool === 'udl') setSketchLabel('w = 5 kN/m');
                  if (tool === 'moment') setSketchLabel('M = 12 kN·m');
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                  sketchTool === tool
                    ? 'bg-[#0284C7] text-white border-[#0284C7]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
            <input
              type="text"
              value={sketchLabel}
              onChange={(e) => setSketchLabel(e.target.value)}
              maxLength={24}
              placeholder="Label (e.g. 20 kN)"
              className="px-2.5 py-1 text-xs font-mono bg-white border border-slate-300 rounded-md w-32 focus:outline-none focus:border-[#0284C7]"
            />
            <button
              type="button"
              onClick={() => applySketch(DEFAULT_SKETCH)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                setElements([]);
                onChange(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-red-600 hover:bg-red-50 transition-colors"
            >
              Clear
            </button>
          </div>
          <div className="rounded-lg border border-slate-300 bg-white overflow-hidden">
            <svg
              viewBox="0 0 560 220"
              onClick={handleSvgCanvasClick}
              className="w-full h-44 cursor-crosshair select-none"
            >
              <rect width="560" height="220" fill="#F8FAFC" />
              <g stroke="#E2E8F0" strokeWidth="1">
                <line x1="0" y1="55" x2="560" y2="55" />
                <line x1="0" y1="110" x2="560" y2="110" />
                <line x1="0" y1="165" x2="560" y2="165" />
                <line x1="140" y1="0" x2="140" y2="220" />
                <line x1="280" y1="0" x2="280" y2="220" />
                <line x1="420" y1="0" x2="420" y2="220" />
              </g>
              {elements.map((el) => {
                if (el.type === 'beam') {
                  return (
                    <g key={el.id}>
                      <rect
                        x={el.x}
                        y={el.y - 6}
                        width={240}
                        height={12}
                        fill="#E2E8F0"
                        stroke="#0F172A"
                        strokeWidth={2}
                      />
                      <text
                        x={el.x + 120}
                        y={el.y + 24}
                        fontSize={11}
                        fontFamily="monospace"
                        textAnchor="middle"
                        fill="#334155"
                      >
                        {el.label}
                      </text>
                    </g>
                  );
                }
                if (el.type === 'pin') {
                  return (
                    <g key={el.id}>
                      <polygon
                        points={`${el.x},${el.y} ${el.x - 10},${el.y + 18} ${el.x + 10},${el.y + 18}`}
                        fill="#CBD5E1"
                        stroke="#0F172A"
                        strokeWidth={2}
                      />
                      <text
                        x={el.x}
                        y={el.y + 33}
                        fontSize={11}
                        fontFamily="monospace"
                        textAnchor="middle"
                        fill="#0F172A"
                      >
                        {el.label}
                      </text>
                    </g>
                  );
                }
                if (el.type === 'roller') {
                  return (
                    <g key={el.id}>
                      <circle
                        cx={el.x}
                        cy={el.y + 10}
                        r={8}
                        fill="#CBD5E1"
                        stroke="#0F172A"
                        strokeWidth={2}
                      />
                      <line
                        x1={el.x - 14}
                        y1={el.y + 20}
                        x2={el.x + 14}
                        y2={el.y + 20}
                        stroke="#0F172A"
                        strokeWidth={2}
                      />
                      <text
                        x={el.x}
                        y={el.y + 34}
                        fontSize={11}
                        fontFamily="monospace"
                        textAnchor="middle"
                        fill="#0F172A"
                      >
                        {el.label}
                      </text>
                    </g>
                  );
                }
                if (el.type === 'load') {
                  return (
                    <g key={el.id}>
                      <line
                        x1={el.x}
                        y1={el.y - 46}
                        x2={el.x}
                        y2={el.y - 8}
                        stroke="#0284C7"
                        strokeWidth={2.5}
                      />
                      <polygon
                        points={`${el.x},${el.y - 6} ${el.x - 5},${el.y - 16} ${el.x + 5},${el.y - 16}`}
                        fill="#0284C7"
                      />
                      <text
                        x={el.x}
                        y={el.y - 52}
                        fontSize={11}
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                        fill="#0284C7"
                      >
                        {el.label}
                      </text>
                    </g>
                  );
                }
                if (el.type === 'udl') {
                  return (
                    <g key={el.id}>
                      <rect
                        x={el.x}
                        y={el.y - 34}
                        width={120}
                        height={24}
                        fill="rgba(2,132,199,0.08)"
                        stroke="#0284C7"
                        strokeWidth={1.5}
                      />
                      <text
                        x={el.x + 60}
                        y={el.y - 40}
                        fontSize={11}
                        fontFamily="monospace"
                        fontWeight="bold"
                        textAnchor="middle"
                        fill="#0284C7"
                      >
                        {el.label}
                      </text>
                    </g>
                  );
                }
                return (
                  <g key={el.id}>
                    <path
                      d={`M ${el.x - 14} ${el.y - 14} A 18 18 0 1 1 ${el.x + 14} ${el.y + 14}`}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth={2.2}
                    />
                    <text
                      x={el.x}
                      y={el.y - 24}
                      fontSize={11}
                      fontFamily="monospace"
                      fontWeight="bold"
                      textAnchor="middle"
                      fill="#D97706"
                    >
                      {el.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <PenTool className="w-3.5 h-3.5 text-[#0284C7]" />
            Click anywhere on the grid to place the selected symbol.
          </p>
        </div>
      )}

      {uploadError && (
        <p className="text-xs text-red-600 font-medium">{uploadError}</p>
      )}

      {value && (
        <div className="pt-2 border-t border-slate-200 space-y-2">
          {value.kind === 'uploaded_image' && (
            <div className="rounded-lg border border-slate-200 bg-white p-2">
              <img
                src={value.dataUrl}
                alt={value.caption || 'Uploaded diagram preview'}
                referrerPolicy="no-referrer"
                className="max-h-48 mx-auto object-contain rounded"
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            <ImagePlus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={caption}
              maxLength={LIMITS.CAPTION_MAX}
              onChange={(e) => {
                setCaption(e.target.value);
                onChange({ ...value, caption: e.target.value });
              }}
              placeholder="Diagram caption (e.g., Simply supported beam FBD with 20 kN load)"
              className="w-full px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-md focus:outline-none focus:border-[#0284C7]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
