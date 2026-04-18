'use client'
import Image from "next/image";
import { useEffect, useState, useRef, useMemo, use } from "react";
import { useRouter } from "next/navigation";
import { db } from "../../../lib/firebase"
import { collection, getDocs, query, orderBy, addDoc, where, doc, updateDoc } from "firebase/firestore";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail } from "firebase/auth";
import ExistingProductDetail from "./details";
import { useSearchParams } from "next/navigation";
import { revalidateProductDetail } from "../../actions/revalidate";
import { Sun, CloudSun, Cloud, CloudRain, Droplets, Wind, Flower2, XCircle, Zap, Activity, Signal } from "lucide-react";

export default function ProductDetail() {
  const [imgUrl, setImgUrl] = useState([]);
  const searchParams = useSearchParams();
  const productParam = searchParams.get('product') || "";
  const [existingDocId, setExistingDocId] = useState(null);
  
  const [formData, setFormData] = useState({
    product: productParam,
    sunlight: "",
    waterNeeds: "",
    fragrance: "false",
    difficulty: "",
    description: ""
  });

  useEffect(() => {
    async function fetchProductDetail() {
      if (!productParam) return;
      
      // Fetch product image from Sangfum
      const q = query(collection(db, "Sangfum"), where("product", "==", productParam));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const docData = querySnapshot.docs[0].data();
        setImgUrl(docData.urls || []);
      }

      // Fetch existing care details from ProductDetail
      const detailQuery = query(collection(db, "ProductDetail"), where("product", "==", productParam));
      const detailSnapshot = await getDocs(detailQuery);
      if (!detailSnapshot.empty) {
        const doc = detailSnapshot.docs[0];
        const data = doc.data();
        setExistingDocId(doc.id);
        setFormData({
          product: productParam,
          sunlight: data.sunlight || "",
          waterNeeds: data.waterNeeds || "",
          fragrance: data.fragrance || "false",
          difficulty: data.difficulty || "",
          description: data.description || ""
        });
      } else {
        // Reset form if no existing details found
        setExistingDocId(null);
        setFormData({
          product: productParam,
          sunlight: "",
          waterNeeds: "",
          fragrance: "false",
          difficulty: "",
          description: ""
        });
      }
    }
    fetchProductDetail();
  }, [productParam]);



  async function handleSubmit(e) {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.sunlight || !formData.waterNeeds) {
      alert("Please select Sunlight and Water needs.");
      return;
    }

    try{
      if (existingDocId) {
        // Update existing document
        const docRef = doc(db, "ProductDetail", existingDocId);
        await updateDoc(docRef, {
          ...formData,
          updatedAt: new Date(),
          updatedBy: getAuth().currentUser ? getAuth().currentUser.email : "anonymous",
        });
        await revalidateProductDetail();
        alert("Product detail updated successfully!");
      } else {
        // Create new document
        const docRef = await addDoc(collection(db, "ProductDetail"), {
          ...formData,
          createdAt: new Date(),
          submittedBy: getAuth().currentUser ? getAuth().currentUser.email : "anonymous",
        });
        console.log("Document written with ID: ", docRef.id);
        setExistingDocId(docRef.id); // Set ID after creation so subsequent saves are updates
        await revalidateProductDetail();
        alert("Product detail added successfully!");
      }
    } catch (error) {
      console.error("Error saving document: ", error);
      alert("Error saving product detail: " + error.message);
    }
  }

  const RadioBlock = ({ name, value, selected, onChange, icon: Icon, label }) => (
    <label 
      className={`
        flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-200
        ${selected === value 
          ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md' 
          : 'border-slate-200 hover:border-emerald-200 hover:bg-slate-50 text-slate-600'}
      `}
    >
      <input 
        type="radio" 
        name={name} 
        value={value} 
        checked={selected === value}
        onChange={onChange}
        className="sr-only"
      />
      <Icon className={`w-8 h-8 mb-2 ${selected === value ? 'text-emerald-500' : 'text-slate-400'}`} />
      <span className="font-medium text-sm">{label}</span>
    </label>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          
          {/* Header Section */}
          <div className="bg-slate-900 px-6 py-8 text-white">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">Plant Care Dashboard</h1>
            <p className="text-slate-400">Manage care details for <span className="text-emerald-400 font-semibold">{productParam || 'New Product'}</span></p>
          </div>

          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Column: Image & Basic Info */}
              <div className="lg:col-span-1 space-y-6">
                <div className="aspect-square relative rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                  {imgUrl.length > 0 ? (
                    <Image 
                      src={imgUrl[0]} 
                      alt="Product Image" 
                      fill 
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-400">
                      No Image Available
                    </div>
                  )}
                </div>
                
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Product Name</label>
                  <input 
                    type="text" 
                    value={formData.product}
                    readOnly
                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg text-slate-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Right Column: Care Form */}
              <div className="lg:col-span-2">
                <form onSubmit={handleSubmit} className="space-y-8">
                  
                  {/* Sunlight Section */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Sun className="w-5 h-5 text-orange-400" /> Sunlight Requirements
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      
                      <RadioBlock 
                        name="sunlight" 
                        value="Semi-Sunny" 
                        label="Semi-Sunny" 
                        icon={CloudSun}
                        selected={formData.sunlight}
                        onChange={(e) => setFormData({...formData, sunlight: e.target.value})}
                      />
                      <RadioBlock 
                        name="sunlight" 
                        value="Sunny" 
                        label="Sunny" 
                        icon={Sun}
                        selected={formData.sunlight}
                        onChange={(e) => setFormData({...formData, sunlight: e.target.value})}
                      />
                    </div>
                  </div>

                  {/* Water Section */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Droplets className="w-5 h-5 text-blue-400" /> Watering Needs
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      <RadioBlock 
                        name="waterNeeds" 
                        value="daily" 
                        label="Daily" 
                        icon={CloudRain}
                        selected={formData.waterNeeds}
                        onChange={(e) => setFormData({...formData, waterNeeds: e.target.value})}
                      />
                      <RadioBlock 
                        name="waterNeeds" 
                        value="biweekly" 
                        label="Bi-Weekly" 
                        icon={Droplets}
                        selected={formData.waterNeeds}
                        onChange={(e) => setFormData({...formData, waterNeeds: e.target.value})}
                      />
                      <RadioBlock 
                        name="waterNeeds" 
                        value="weekly" 
                        label="Weekly" 
                        icon={Wind} // Using Wind for dry/weekly metaphor or change icon as needed
                        selected={formData.waterNeeds}
                        onChange={(e) => setFormData({...formData, waterNeeds: e.target.value})}
                      />
                    </div>
                  </div>
                   {/* Difficulty Section */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Activity className="w-5 h-5 text-purple-400" /> Difficulty Level
                    </h3>
                    <div className="grid grid-cols-3 gap-3">
                      <RadioBlock 
                        name="difficulty" 
                        value="Easy" 
                        label="Easy" 
                        icon={Zap}
                        selected={formData.difficulty}
                        onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                      />
                      <RadioBlock 
                        name="difficulty" 
                        value="Normal" 
                        label="Normal" 
                        icon={Activity}
                        selected={formData.difficulty}
                        onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                      />
                      <RadioBlock 
                        name="difficulty" 
                        value="Difficult" 
                        label="Difficult" 
                        icon={Signal} 
                        selected={formData.difficulty}
                        onChange={(e) => setFormData({...formData, difficulty: e.target.value})}
                      />
                    </div>
                  </div>

                  {/* Fragrance Section */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <Flower2 className="w-5 h-5 text-pink-400" /> Fragrance
                    </h3>
                    <div className="grid grid-cols-2 gap-3 max-w-sm">
                      <RadioBlock 
                        name="fragrance" 
                        value="true" 
                        label="Yes" 
                        icon={Flower2}
                        selected={formData.fragrance}
                        onChange={(e) => setFormData({...formData, fragrance: e.target.value})}
                      />
                      <RadioBlock 
                        name="fragrance" 
                        value="false" 
                        label="No" 
                        icon={XCircle}
                        selected={formData.fragrance}
                        onChange={(e) => setFormData({...formData, fragrance: e.target.value})}
                      />
                    </div>
                  </div>

                  {/* Description Section */}
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Additional Notes</h3>
                    <textarea 
                      name="description" 
                      placeholder="Add specific care instructions, soil preferences, or other notes..."
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all h-32 resize-none"
                    ></textarea>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-slate-100">
                    <button 
                      type="submit" 
                      className="w-full bg-slate-900 hover:bg-emerald-600 text-white font-bold py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-emerald-500/30 flex items-center justify-center gap-2"
                    >
                      Save Product Details
                    </button>
                  </div>

                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Existing Details Section */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-800 mb-6 pb-4 border-b border-slate-100">Existing Details</h2>
          <ExistingProductDetail params={{product: productParam, imgUrl: imgUrl}} />
        </div>
      </div>
    </div>
  );
}