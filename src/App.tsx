/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Smartphone, 
  IndianRupee, 
  Layers, 
  Maximize, 
  Download, 
  RefreshCw, 
  CheckCircle2, 
  Image as ImageIcon,
  Loader2,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Dimension = '1080x1080' | '1080x1350' | '1080x1920';
type Style = 'Minimal White' | 'Dark Premium' | 'Festival Theme';

interface PosterData {
  modelName: string;
  storage: string;
  price: string;
  extraDetails: string;
  style: Style;
  dimension: Dimension;
  image: string | null;
}

export default function App() {
  const [formData, setFormData] = useState<PosterData>({
    modelName: '',
    storage: '128GB',
    price: '',
    extraDetails: '',
    style: 'Minimal White',
    dimension: '1080x1080',
    image: null,
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'image/png') {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData(prev => ({ ...prev, image: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload a PNG image.');
    }
  };

  const generatePoster = async () => {
    if (!formData.modelName || !formData.price || !formData.image) {
      alert('Please fill in all required fields and upload an image.');
      return;
    }

    setIsGenerating(true);
    
    // Simulate generation delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const canvas = canvasRef.current;
    if (!canvas) return;

    const [width, height] = formData.dimension.split('x').map(Number);
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Draw Background
    if (formData.style === 'Minimal White') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      // Add some subtle patterns
      ctx.strokeStyle = '#F1F5F9';
      ctx.lineWidth = 1;
      for (let i = 0; i < width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
    } else if (formData.style === 'Dark Premium') {
      const gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width);
      gradient.addColorStop(0, '#1E293B');
      gradient.addColorStop(1, '#0F172A');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    } else {
      // Festival Theme
      ctx.fillStyle = '#7C3AED'; // Purple base
      ctx.fillRect(0, 0, width, height);
      // Add some "festival" circles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 200, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Draw Mobile Image
    const img = new Image();
    img.src = formData.image;
    await new Promise((resolve) => {
      img.onload = resolve;
    });

    const imgRatio = img.width / img.height;
    const targetHeight = height * 0.6;
    const targetWidth = targetHeight * imgRatio;
    ctx.drawImage(img, (width - targetWidth) / 2, height * 0.1, targetWidth, targetHeight);

    // 3. Draw Text
    ctx.textAlign = 'center';
    
    // Model Name
    ctx.font = `bold ${height * 0.06}px Outfit`;
    ctx.fillStyle = formData.style === 'Minimal White' ? '#0F172A' : '#FFFFFF';
    ctx.fillText(formData.modelName.toUpperCase(), width / 2, height * 0.75);

    // Storage & Specs
    ctx.font = `${height * 0.03}px Inter`;
    ctx.fillStyle = formData.style === 'Minimal White' ? '#64748B' : '#94A3B8';
    ctx.fillText(`${formData.storage} | ${formData.extraDetails || 'Brand New'}`, width / 2, height * 0.8);

    // Price Tag
    const priceText = `₹${Number(formData.price).toLocaleString('en-IN')}`;
    ctx.font = `bold ${height * 0.08}px Outfit`;
    ctx.fillStyle = formData.style === 'Minimal White' ? '#2563EB' : '#60A5FA';
    ctx.fillText(priceText, width / 2, height * 0.9);

    // Store Name
    ctx.font = `500 ${height * 0.02}px Inter`;
    ctx.fillStyle = formData.style === 'Minimal White' ? '#94A3B8' : '#64748B';
    ctx.fillText('KRISHNA MOBILE STORE', width / 2, height * 0.95);

    setGeneratedImage(canvas.toDataURL('image/png'));
    setIsGenerating(false);
  };

  const downloadPoster = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.download = `poster-${formData.modelName.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = generatedImage;
    link.click();
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200">
            K
          </div>
          <div>
            <h1 className="font-display font-bold text-lg tracking-tight">Krishna Mobile</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Poster Generator</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full">
            <div className="w-6 h-6 bg-slate-200 rounded-full overflow-hidden">
              <img src="https://picsum.photos/seed/store/100/100" alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <span className="text-xs font-medium text-slate-600">Store Preview</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Panel: Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6"
          >
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                <Layers size={20} />
              </div>
              <h2 className="font-display font-bold text-xl">Poster Details</h2>
            </div>

            <div className="space-y-5">
              {/* Image Upload */}
              <div>
                <label className="label-text">Upload Mobile Image (PNG)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all ${
                    formData.image ? 'border-emerald-200 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:border-blue-400 hover:bg-blue-50'
                  }`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/png" 
                    className="hidden" 
                  />
                  {formData.image ? (
                    <div className="text-center">
                      <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={32} />
                      <p className="text-sm font-medium text-emerald-700">Image Uploaded</p>
                      <p className="text-xs text-emerald-600 mt-1">Click to change</p>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload className="mx-auto text-slate-400 mb-2" size={32} />
                      <p className="text-sm font-medium text-slate-600">Click to upload PNG</p>
                      <p className="text-xs text-slate-400 mt-1">Transparent background recommended</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Model Name */}
              <div>
                <label className="label-text">Model Name</label>
                <div className="relative">
                  <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="e.g. iPhone 15 Pro Max"
                    className="input-field pl-11"
                    value={formData.modelName}
                    onChange={(e) => setFormData(prev => ({ ...prev, modelName: e.target.value }))}
                  />
                </div>
              </div>

              {/* Storage & Price */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Storage</label>
                <div className="relative">
                  <select 
                    className="input-field appearance-none pr-10"
                    value={formData.storage}
                    onChange={(e) => setFormData(prev => ({ ...prev, storage: e.target.value }))}
                  >
                    <option>128GB</option>
                    <option>256GB</option>
                    <option>512GB</option>
                    <option>1TB</option>
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                </div>
                </div>
                <div>
                  <label className="label-text">Price</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="number" 
                      placeholder="59,999"
                      className="input-field pl-11"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Extra Details */}
              <div>
                <label className="label-text">Extra Details</label>
                <textarea 
                  rows={2}
                  placeholder="e.g. 1 Year Warranty, Free Case"
                  className="input-field resize-none"
                  value={formData.extraDetails}
                  onChange={(e) => setFormData(prev => ({ ...prev, extraDetails: e.target.value }))}
                />
              </div>

              {/* Style & Dimensions */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-text">Background Style</label>
                  <div className="relative">
                    <select 
                      className="input-field appearance-none pr-10"
                      value={formData.style}
                      onChange={(e) => setFormData(prev => ({ ...prev, style: e.target.value as Style }))}
                    >
                      <option>Minimal White</option>
                      <option>Dark Premium</option>
                      <option>Festival Theme</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                  </div>
                </div>
                <div>
                  <label className="label-text">Dimensions</label>
                  <div className="relative">
                    <select 
                      className="input-field appearance-none pr-10"
                      value={formData.dimension}
                      onChange={(e) => setFormData(prev => ({ ...prev, dimension: e.target.value as Dimension }))}
                    >
                      <option value="1080x1080">Instagram Square</option>
                      <option value="1080x1350">Instagram Portrait</option>
                      <option value="1080x1920">Story</option>
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <button 
                onClick={generatePoster}
                disabled={isGenerating}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-blue-200 flex items-center justify-center gap-2 transition-all active:scale-95 ${
                  isGenerating ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Generating Poster...
                  </>
                ) : (
                  <>
                    <RefreshCw size={20} />
                    Generate Poster
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Right Panel: Preview */}
        <div className="lg:col-span-7 space-y-6">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card p-6 h-full flex flex-col"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Maximize size={20} />
                </div>
                <h2 className="font-display font-bold text-xl">Live Preview</h2>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={downloadPoster}
                  disabled={!generatedImage}
                  className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Download"
                >
                  <Download size={20} />
                </button>
                <button 
                  onClick={generatePoster}
                  disabled={!generatedImage || isGenerating}
                  className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Regenerate"
                >
                  <RefreshCw size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden relative flex items-center justify-center min-h-[400px]">
              <AnimatePresence mode="wait">
                {isGenerating ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin" />
                      <ImageIcon className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600" size={24} />
                    </div>
                    <p className="text-sm font-medium text-slate-500">Crafting your professional poster...</p>
                  </motion.div>
                ) : generatedImage ? (
                  <motion.div 
                    key="preview"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full h-full flex items-center justify-center p-4"
                  >
                    <img 
                      src={generatedImage} 
                      alt="Generated Poster" 
                      className="max-w-full max-h-full shadow-2xl rounded-lg object-contain"
                    />
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center p-10"
                  >
                    <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-4 text-slate-300">
                      <ImageIcon size={40} />
                    </div>
                    <h3 className="text-slate-900 font-bold text-lg mb-2">No Preview Available</h3>
                    <p className="text-slate-500 text-sm max-w-xs mx-auto">
                      Fill in the details and click generate to see your professional mobile store poster here.
                    </p>
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-6 inline-flex items-center gap-2 text-blue-600 font-semibold text-sm hover:underline"
                    >
                      Start by uploading an image <ChevronRight size={16} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Hidden Canvas for Generation */}
            <canvas ref={canvasRef} className="hidden" />
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © 2026 Krishna Mobile Store. All rights reserved. Professional Poster Generation Tool.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors">Documentation</a>
            <a href="#" className="text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors">Support</a>
            <a href="#" className="text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors">Privacy Policy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
