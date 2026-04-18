import { db } from "../../../lib/firebase"
import { collection, getDocs, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { Sun, CloudSun, Cloud, CloudRain, Droplets, Wind, Flower2, XCircle, Info, Activity, Signal, Zap } from "lucide-react";

export default function ExistingProductDetail({ params }) {
  const [productDetail, setProductDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProductDetail() {
      if (!params || !params.product) return;
      
      setLoading(true);
      try {
        const q = query(collection(db, "ProductDetail"), where("product", "==", params.product));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          // Get the most recent submission if multiple exist (though query doesn't sort, we take the first)
          const docData = querySnapshot.docs[0].data();
          setProductDetail(docData);
        } else {
          setProductDetail(null);
        }
      } catch (error) {
        console.error("Error fetching detail:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProductDetail();
  }, [params?.product]);

  if (loading) return <div className="p-4 text-slate-400 flex items-center gap-2"><div className="animate-spin h-4 w-4 border-2 border-emerald-500 rounded-full border-t-transparent"></div> Loading details...</div>;
  if (!productDetail) return <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300 text-slate-400 italic">No detailed care information found for this product yet. add one above.</div>;

  const getSunlightInfo = (val) => {
    switch(val) {
      case 'full': return { label: 'Full Sun', Icon: Sun, color: 'text-orange-500', bg: 'bg-orange-50' };
      case 'partial': return { label: 'Partial Shade', Icon: CloudSun, color: 'text-yellow-500', bg: 'bg-yellow-50' };
      case 'shade': return { label: 'Full Shade', Icon: Cloud, color: 'text-slate-500', bg: 'bg-slate-50' };
      default: return { label: 'Not Specified', Icon: Sun, color: 'text-slate-400', bg: 'bg-slate-50' };
    }
  };

  const getWaterInfo = (val) => {
    switch(val) {
      case 'daily': return { label: 'Daily', Icon: CloudRain, color: 'text-blue-500', bg: 'bg-blue-50' };
      case 'biweekly': return { label: 'Bi-Weekly', Icon: Droplets, color: 'text-cyan-500', bg: 'bg-cyan-50' };
      case 'weekly': return { label: 'Weekly', Icon: Wind, color: 'text-teal-500', bg: 'bg-teal-50' };
      default: return { label: 'Not Specified', Icon: Droplets, color: 'text-slate-400', bg: 'bg-slate-50' };
    }
  };

  const getFragranceInfo = (val) => {
    // Check for string "true"/"false" or boolean
    const isFragrant = val === 'true' || val === true;
    return isFragrant 
      ? { label: 'Fragrant', Icon: Flower2, color: 'text-pink-500', bg: 'bg-pink-50' }
      : { label: 'No Fragrance', Icon: XCircle, color: 'text-slate-400', bg: 'bg-slate-50' };
  };

  const getDifficultyInfo = (val) => {
    switch(val) {
      case 'Easy': return { label: 'Easy', Icon: Zap, color: 'text-green-500', bg: 'bg-green-50' };
      case 'Normal': return { label: 'Normal', Icon: Activity, color: 'text-yellow-500', bg: 'bg-yellow-50' };
      case 'Difficult': return { label: 'Difficult', Icon: Signal, color: 'text-red-500', bg: 'bg-red-50' };
      default: return { label: 'Not Specified', Icon: Info, color: 'text-slate-400', bg: 'bg-slate-50' };
    }
  };

  const sunInfo = getSunlightInfo(productDetail.sunlight);
  const waterInfo = getWaterInfo(productDetail.waterNeeds);
  const fragranceInfo = getFragranceInfo(productDetail.fragrance);
  const difficultyInfo = getDifficultyInfo(productDetail.difficulty);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Sunlight Block */}
        <div className={`p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 ${sunInfo.bg} transition-transform hover:scale-[1.02]`}>
          <div className={`p-3 bg-white rounded-full shadow-sm`}>
            <sunInfo.Icon className={`w-6 h-6 ${sunInfo.color}`} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Sunlight</p>
            <p className="text-lg font-bold text-slate-800">{sunInfo.label}</p>
          </div>
        </div>

        {/* Water Block */}
        <div className={`p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 ${waterInfo.bg} transition-transform hover:scale-[1.02]`}>
          <div className={`p-3 bg-white rounded-full shadow-sm`}>
            <waterInfo.Icon className={`w-6 h-6 ${waterInfo.color}`} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Water</p>
            <p className="text-lg font-bold text-slate-800">{waterInfo.label}</p>
          </div>
        </div>

        {/* Fragrance Block */}
        <div className={`p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 ${fragranceInfo.bg} transition-transform hover:scale-[1.02]`}>
          <div className={`p-3 bg-white rounded-full shadow-sm`}>
            <fragranceInfo.Icon className={`w-6 h-6 ${fragranceInfo.color}`} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Fragrance</p>
            <p className="text-lg font-bold text-slate-800">{fragranceInfo.label}</p>
          </div>
        </div>

        {/* Difficulty Block */}
        <div className={`p-4 rounded-xl border border-slate-100 shadow-sm flex items-center gap-4 ${difficultyInfo.bg} transition-transform hover:scale-[1.02]`}>
          <div className={`p-3 bg-white rounded-full shadow-sm`}>
            <difficultyInfo.Icon className={`w-6 h-6 ${difficultyInfo.color}`} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Difficulty</p>
            <p className="text-lg font-bold text-slate-800">{difficultyInfo.label}</p>
          </div>
        </div>
      </div>

      {productDetail.description && (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 shadow-sm">
          <h4 className="flex items-center gap-2 font-bold text-slate-800 mb-3 text-lg border-b border-slate-200 pb-2">
            <Info className="w-5 h-5 text-emerald-600" />
            Care Instructions & Notes
          </h4>
          <p className="text-slate-600 leading-relaxed whitespace-pre-wrap text-base">
            {productDetail.description}
          </p>
        </div>
      )}
      
      <div className="text-xs text-slate-400 text-right mt-4 italic border-t border-slate-100 pt-2">
        Last updated: {productDetail.createdAt?.seconds ? new Date(productDetail.createdAt.seconds * 1000).toLocaleDateString() : 'Recently'}
      </div>
    </div>
  )
}