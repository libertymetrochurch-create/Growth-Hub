
import React, { useState, useEffect, useRef } from 'react';
import { 
  db, 
  auth, 
  storage, 
  User, 
  doc, 
  getDoc, 
  updateDoc, 
  ref, 
  uploadBytes, 
  getDownloadURL,
  updateProfile
} from '../firebase';

interface ProfileProps {
  user: User;
  onComplete?: () => void;
}

type UploadStatus = 'idle' | 'optimizing' | 'uploading' | 'success' | 'error';

const Profile: React.FC<ProfileProps> = ({ user, onComplete }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showReward, setShowReward] = useState(false);
  
  // Image Upload States
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
  const [imgNaturalSize, setImgNaturalSize] = useState({ w: 0, h: 0 });

  const activeImageRef = useRef<HTMLImageElement | null>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    surname: '',
    gender: '',
    address: '',
    phoneNumber: '',
    location: '',
    bio: ''
  });
  const [photoURL, setPhotoURL] = useState(user.photoURL || '');
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const nameParts = (data.displayName || user.displayName || '').split(' ');
          
          const profileData = {
            firstName: data.firstName || nameParts[0] || '',
            surname: data.surname || nameParts.slice(1).join(' ') || '',
            gender: data.gender || '',
            address: data.address || '',
            phoneNumber: data.phoneNumber || '',
            location: data.location || '',
            bio: data.bio || ''
          };
          setFormData(profileData);
          if (data.photoURL) setPhotoURL(data.photoURL);
          
          if (!data.profileCompleted) {
            setIsEditing(true);
          }
        } else {
          setIsEditing(true);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileData();
  }, [user.uid, user.displayName]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (e.g., max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ text: 'Image is too large (max 5MB)', type: 'error' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const src = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        activeImageRef.current = img;
        setImgNaturalSize({ w: img.width, h: img.height });
        setTempImage(src);
        setZoom(1);
        setOffset({ x: 0, y: 0 });
        setUploadStatus('idle');
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    setDragStart({ x: clientX - offset.x, y: clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
    setOffset({
      x: clientX - dragStart.x,
      y: clientY - dragStart.y
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const performUpload = async () => {
    const img = activeImageRef.current;
    if (!img || uploadStatus === 'uploading' || uploadStatus === 'optimizing') return;
    
    setUploadStatus('optimizing');
    setMessage(null);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const TARGET_SIZE = 512; // Higher quality
      canvas.width = TARGET_SIZE;
      canvas.height = TARGET_SIZE;

      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        const visualFrameSize = window.innerWidth < 768 ? 256 : 288;
        const canvasToVisualScale = TARGET_SIZE / visualFrameSize;
        
        ctx.clearRect(0, 0, TARGET_SIZE, TARGET_SIZE);
        ctx.save();
        
        // Center of the target canvas
        ctx.translate(TARGET_SIZE/2, TARGET_SIZE/2);
        ctx.scale(zoom, zoom);
        
        // Apply user drag offset (scaled to canvas size)
        ctx.translate(offset.x * canvasToVisualScale / zoom, offset.y * canvasToVisualScale / zoom);
        
        // Draw the image centered
        const coverScale = Math.max(TARGET_SIZE / img.naturalWidth, TARGET_SIZE / img.naturalHeight);
        const drawW = img.naturalWidth * coverScale;
        const drawH = img.naturalHeight * coverScale;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        
        ctx.restore();
      }

      setUploadStatus('uploading');
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85);
      });
      
      if (!blob) throw new Error("Image processing failed");

      const storageRef = ref(storage, `profiles/${user.uid}_${Date.now()}.jpg`);
      const uploadResult = await uploadBytes(storageRef, blob);
      const url = await getDownloadURL(uploadResult.ref);
      
      setPhotoURL(url);
      setUploadStatus('success');

      // Update Auth Profile
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { photoURL: url });
      }

      // Update Firestore immediately
      await updateDoc(doc(db, 'users', user.uid), { photoURL: url });

      setTimeout(() => {
        setTempImage(null);
        setUploadStatus('idle');
        setMessage({ text: 'Photo updated!', type: 'success' });
      }, 300);
    } catch (error: any) {
      console.error("Profile Upload Error:", error);
      setUploadStatus('error');
      let errorMsg = 'Upload failed. Check your connection.';
      if (error.code === 'storage/unauthorized') {
        errorMsg = 'Permission denied. Please enable Firebase Storage.';
      }
      setMessage({ text: errorMsg, type: 'error' });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setFormData(p => ({ ...p, location: `${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}` })),
      () => setMessage({ text: 'Unable to get location.', type: 'error' })
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const fullDisplayName = `${formData.firstName} ${formData.surname}`.trim();
    try {
      if (auth.currentUser) {
        await updateProfile(auth.currentUser, { displayName: fullDisplayName });
      }
      
      // Explicitly include photoURL in the document update
      await updateDoc(doc(db, 'users', user.uid), { 
        ...formData, 
        displayName: fullDisplayName, 
        photoURL: photoURL,
        profileCompleted: true 
      });
      
      setMessage({ text: 'Profile saved successfully!', type: 'success' });
      setIsEditing(false);
      setShowReward(true);
      
      setTimeout(() => {
        setShowReward(false);
        if (onComplete) onComplete();
      }, 2000);
    } catch (error) {
      console.error("Profile Save Error:", error);
      setMessage({ text: 'Failed to save profile. Please try again.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 font-sans relative z-10">
      
      {showReward && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/60 backdrop-blur-sm">
          <div className="bg-emerald-600 text-white p-8 rounded-3xl shadow-2xl animate-bounce text-center border border-white/20">
            <h2 className="text-2xl font-bold mb-2">Profile Complete!</h2>
            <p>Welcome to the Growth Hub community.</p>
          </div>
        </div>
      )}

      {tempImage && (
        <div className="fixed inset-0 z-[150] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-6" onMouseUp={handleMouseUp}>
          <div className="bg-white rounded-[3rem] p-8 md:p-12 w-full max-w-md space-y-8 shadow-2xl">
            <div className="text-center">
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Adjust Photo</h3>
              <p className="text-slate-400 text-sm font-medium mt-1">Position and scale your avatar</p>
            </div>

            <div 
              className="aspect-square rounded-[2rem] overflow-hidden bg-slate-100 relative cursor-move border-4 border-slate-50 shadow-inner"
              onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onTouchStart={handleMouseDown} onTouchMove={handleMouseMove}
            >
              <img 
                src={tempImage} alt="Preview" className="max-w-none select-none"
                style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`, width: imgNaturalSize.w > imgNaturalSize.h ? 'auto' : '100%', height: imgNaturalSize.h > imgNaturalSize.w ? 'auto' : '100%', minWidth: '100%', minHeight: '100%', objectFit: 'cover' }}
              />
              <div className="absolute inset-0 pointer-events-none border-[30px] border-black/10 rounded-full"></div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <i className="fas fa-magnifying-glass-minus text-slate-300"></i>
                <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(e) => setZoom(parseFloat(e.target.value))} className="flex-1 accent-emerald-600 h-1.5 bg-slate-100 rounded-full appearance-none cursor-pointer" />
                <i className="fas fa-magnifying-glass-plus text-slate-300"></i>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setTempImage(null)} 
                disabled={uploadStatus === 'uploading'}
                className="flex-1 py-4 font-black text-[11px] uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={performUpload} 
                disabled={uploadStatus === 'uploading' || uploadStatus === 'optimizing'}
                className="flex-[2] py-4 bg-emerald-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {uploadStatus === 'uploading' || uploadStatus === 'optimizing' ? (
                  <><i className="fas fa-circle-notch animate-spin"></i> Processing...</>
                ) : (
                  'Apply Photo'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex justify-between items-end mb-12">
        <div>
          <p className="text-[12px] font-bold text-emerald-600 mb-1 uppercase tracking-widest opacity-80 italic">Identity</p>
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter">Your Profile</h1>
        </div>
        {!isEditing && (
          <button onClick={() => setIsEditing(true)} className="px-6 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-black uppercase tracking-widest shadow-sm hover:bg-slate-50 transition-all">
            Edit Details
          </button>
        )}
      </header>

      {message && (
        <div className={`mb-8 p-4 rounded-2xl text-xs font-bold uppercase tracking-widest text-center animate-fade-in ${message.type === 'error' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
          {message.text}
        </div>
      )}

      {!isEditing ? (
        <div className="bg-white/70 backdrop-blur-xl rounded-[3rem] border border-white shadow-2xl shadow-slate-200/50 overflow-hidden p-8 md:p-12 flex flex-col md:flex-row gap-10 items-center md:items-start transition-all">
          <div className="w-40 h-40 md:w-56 md:h-56 rounded-[2.5rem] overflow-hidden bg-slate-50 shrink-0 shadow-inner border-4 border-white">
            <img src={photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 text-center md:text-left space-y-6">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 bg-emerald-50 px-4 py-1.5 rounded-full">{formData.gender || 'Believer'}</span>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 mt-4 tracking-tight leading-none">{formData.firstName} {formData.surname}</h2>
              <div className="flex items-center justify-center md:justify-start gap-2 mt-4 text-slate-400 font-bold text-sm">
                <i className="fas fa-location-dot text-emerald-500"></i> {formData.location || 'Steward in transit'}
              </div>
            </div>
            <p className="text-slate-500 leading-relaxed italic text-lg max-w-xl">"{formData.bio || 'Navigating the journey from seeker to steward.'}"</p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="bg-white/80 backdrop-blur-xl p-8 md:p-14 rounded-[3rem] border border-white shadow-2xl shadow-slate-200/50 space-y-8 animate-fade-in">
          <div className="flex flex-col items-center gap-6 mb-10">
            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] overflow-hidden bg-slate-50 border-4 border-white shadow-xl relative group-hover:scale-105 transition-transform duration-500">
                <img src={photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} alt="Profile" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity backdrop-blur-[2px]"><i className="fas fa-camera text-2xl"></i></div>
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/jpeg,image/png" onChange={handleFileChange} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Select a new journey photo</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Given Name</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} required placeholder="First Name" className="w-full p-5 bg-slate-50/50 border-2 border-transparent rounded-2xl md:rounded-3xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-sm font-bold" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Family Name</label>
              <input type="text" name="surname" value={formData.surname} onChange={handleInputChange} required placeholder="Surname" className="w-full p-5 bg-slate-50/50 border-2 border-transparent rounded-2xl md:rounded-3xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-sm font-bold" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Honorific</label>
              <select name="gender" value={formData.gender} onChange={handleInputChange} required className="w-full p-5 bg-slate-50/50 border-2 border-transparent rounded-2xl md:rounded-3xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-sm font-bold appearance-none">
                <option value="" disabled>Select Path</option>
                <option value="Brother">Brother</option>
                <option value="Sister">Sister</option>
                <option value="Disciple">Disciple</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Communication</label>
              <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} placeholder="Phone Number" className="w-full p-5 bg-slate-50/50 border-2 border-transparent rounded-2xl md:rounded-3xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-sm font-bold" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Deployment Base</label>
            <div className="flex gap-3">
              <input type="text" name="location" value={formData.location} onChange={handleInputChange} required placeholder="City, Country" className="flex-1 p-5 bg-slate-50/50 border-2 border-transparent rounded-2xl md:rounded-3xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-sm font-bold" />
              <button type="button" onClick={detectLocation} className="px-6 bg-slate-100 text-slate-600 rounded-2xl md:rounded-3xl hover:bg-slate-200 transition-colors"><i className="fas fa-location-dot"></i></button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Personal Mantra</label>
            <textarea name="bio" value={formData.bio} onChange={handleInputChange} rows={3} placeholder="About your spiritual journey..." className="w-full p-6 bg-slate-50/50 border-2 border-transparent rounded-3xl outline-none focus:border-emerald-500 focus:bg-white transition-all text-sm font-medium resize-none shadow-inner"></textarea>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8">
            <p className="text-[10px] text-slate-300 font-bold italic">Fields marked * are required for Hub access</p>
            <div className="flex gap-4 w-full md:w-auto">
              {isEditing && !saving && (
                 <button type="button" onClick={() => setIsEditing(false)} className="flex-1 md:flex-none px-8 py-5 text-slate-400 font-black text-[11px] uppercase tracking-widest">Cancel</button>
              )}
              <button type="submit" disabled={saving} className="flex-1 md:flex-none px-12 py-5 bg-emerald-600 text-white rounded-2xl md:rounded-3xl font-black text-[11px] uppercase tracking-widest shadow-2xl shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50 transition-all">
                {saving ? 'Synchronizing...' : 'Update Sanctuary'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
};

export default Profile;
