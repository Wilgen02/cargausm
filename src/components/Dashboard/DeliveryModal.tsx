import { useState } from 'react';
import { X, Upload, Folder } from 'lucide-react';
import { Activity } from '../../domain/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  activity?: Activity;
  onDeliver: (activityId: string, file: File | null, folderName: string) => Promise<void>;
  existingFolders: string[];
}

export function DeliveryModal({ isOpen, onClose, activity, onDeliver, existingFolders }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [folderName, setFolderName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen || !activity) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return alert('Debes especificar una carpeta.');
    
    setIsUploading(true);
    try {
      await onDeliver(activity.id, file, folderName.trim());
      setFile(null);
      setFolderName('');
      onClose();
    } catch (err) {
      alert('Error al entregar la actividad. Inténtalo de nuevo.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-slate-900/50">
          <div>
            <h2 className="text-xl font-semibold text-slate-100">Entregar {activity.type}</h2>
            <p className="text-sm text-slate-400 mt-1">{activity.name}</p>
          </div>
          <button onClick={onClose} disabled={isUploading} className="text-slate-400 hover:text-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <Folder className="w-4 h-4 text-emerald-400" />
              Carpeta de Destino
            </label>
            <div className="space-y-3">
              <input 
                type="text" 
                value={folderName} 
                onChange={(e) => setFolderName(e.target.value)} 
                placeholder="Ej: Proyecto_Final, Laboratorio_1" 
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2.5 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                disabled={isUploading}
                list="folders-list"
                required
              />
              <datalist id="folders-list">
                {existingFolders.map(f => <option key={f} value={f} />)}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <Upload className="w-4 h-4 text-emerald-400" />
              Archivo Adjunto (opcional)
            </label>
            <div className="relative group">
              <input 
                type="file" 
                onChange={(e) => setFile(e.target.files?.[0] || null)} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
                disabled={isUploading}
              />
              <div className={`w-full border-2 border-dashed rounded-xl p-6 text-center transition-all ${file ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-slate-700 bg-slate-950 group-hover:border-slate-600 group-hover:bg-slate-900'}`}>
                {file ? (
                  <div>
                    <p className="text-emerald-400 font-medium truncate">{file.name}</p>
                    <p className="text-slate-500 text-xs mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">Haz clic o arrastra un archivo aquí</p>
                    <p className="text-slate-500 text-xs mt-1">Sin límite de tamaño</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button 
              type="button" 
              onClick={onClose} 
              disabled={isUploading}
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              disabled={isUploading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-medium shadow-lg shadow-emerald-500/20 transition-all flex justify-center items-center gap-2 disabled:opacity-70"
            >
              {isUploading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Subiendo...
                </>
              ) : (
                'Entregar'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
