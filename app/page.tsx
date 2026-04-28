'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Sparkles, Download, RefreshCw, ImageIcon, ChevronDown } from 'lucide-react';
import clsx from 'clsx';

const STYLES = [
  { id: 'none', label: 'None' },
  { id: 'photorealistic', label: 'Photo' },
  { id: 'artistic', label: 'Artistic' },
  { id: 'digital', label: 'Digital Art' },
  { id: 'anime', label: 'Anime' },
  { id: 'cinematic', label: 'Cinematic' },
];

const RATIOS = [
  { id: '1:1', label: '1:1', description: 'Square' },
  { id: '16:9', label: '16:9', description: 'Landscape' },
  { id: '9:16', label: '9:16', description: 'Portrait' },
  { id: '4:3', label: '4:3', description: 'Classic' },
  { id: '3:4', label: '3:4', description: 'Portrait' },
];

const EXAMPLE_PROMPTS = [
  'A misty mountain valley at golden hour, with pine trees and a serene lake',
  'Futuristic city skyline at night, neon reflections on rain-soaked streets',
  'A cozy reading nook with warm light, stacked books and a cup of tea',
  'Abstract fluid art in teal and gold, swirling patterns',
];

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('photorealistic');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const generate = async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style, aspectRatio }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Generation failed');
      setImages(data.images);
      setSelectedImage(data.images[0]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = async (url: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pixgen-${Date.now()}.webp`;
    a.click();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-slate-800 text-lg tracking-tight">PixGen</span>
          </div>
          <span className="text-sm text-slate-400 hidden sm:block">AI Image Generation</span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid lg:grid-cols-5 gap-8">

          {/* Controls Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Prompt */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <label className="block text-sm font-medium text-slate-700 mb-2">Prompt</label>
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe the image you want to create..."
                rows={4}
                className="w-full resize-none border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-transparent transition"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => { setPrompt(p); textareaRef.current?.focus(); }}
                    className="text-xs text-slate-500 bg-slate-100 hover:bg-slate-200 rounded-full px-3 py-1 transition truncate max-w-[180px]"
                    title={p}
                  >
                    {p.slice(0, 28)}...
                  </button>
                ))}
              </div>
            </div>

            {/* Style */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <label className="block text-sm font-medium text-slate-700 mb-3">Style</label>
              <div className="grid grid-cols-3 gap-2">
                {STYLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStyle(s.id)}
                    className={clsx(
                      'py-2 px-3 rounded-lg text-sm font-medium transition border',
                      style === s.id
                        ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300 hover:text-sky-600'
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Aspect Ratio */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <label className="block text-sm font-medium text-slate-700 mb-3">Aspect Ratio</label>
              <div className="space-y-2">
                {RATIOS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setAspectRatio(r.id)}
                    className={clsx(
                      'w-full flex items-center justify-between py-2.5 px-4 rounded-lg text-sm transition border',
                      aspectRatio === r.id
                        ? 'bg-sky-50 text-sky-700 border-sky-400'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-sky-200'
                    )}
                  >
                    <span className="font-medium">{r.label}</span>
                    <span className="text-xs text-slate-400">{r.description}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generate}
              disabled={loading || !prompt.trim()}
              className={clsx(
                'w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all',
                loading || !prompt.trim()
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-sky-500 hover:bg-sky-600 text-white shadow-md hover:shadow-lg active:scale-[0.98]'
              )}
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Image
                </>
              )}
            </button>
            {!loading && (
              <p className="text-center text-xs text-slate-400">Press Cmd+Enter to generate</p>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}
          </div>

          {/* Output Panel */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {selectedImage ? (
                <>
                  <div className="relative w-full bg-slate-100">
                    <Image
                      src={selectedImage}
                      alt="Generated image"
                      width={1024}
                      height={1024}
                      className="w-full h-auto object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between border-t border-slate-100">
                    <p className="text-xs text-slate-400 truncate max-w-[60%]">{prompt}</p>
                    <button
                      onClick={() => downloadImage(selectedImage)}
                      className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-sky-600 transition"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <ImageIcon className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">Your generated image will appear here</p>
                  <p className="text-slate-400 text-sm mt-1">Enter a prompt and click Generate</p>
                </div>
              )}
            </div>

            {/* Gallery of previous outputs */}
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(img)}
                    className={clsx(
                      'rounded-xl overflow-hidden border-2 transition',
                      selectedImage === img ? 'border-sky-400' : 'border-transparent hover:border-slate-300'
                    )}
                  >
                    <Image
                      src={img}
                      alt={`Generated ${i + 1}`}
                      width={256}
                      height={256}
                      className="w-full h-20 object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
