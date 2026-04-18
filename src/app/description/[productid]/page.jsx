"use client";

import React, { useEffect, useState, useContext, useRef, use } from 'react';
import { db, auth } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs, updateDoc, addDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Sun, CloudSun, Cloud, CloudRain, Droplets, Wind, Flower2, XCircle, ShoppingCart, ArrowLeft, Heart, Share2, Gauge } from "lucide-react";
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const getSunlightInfo = (val) => {
  if (!val) return null;
  const lowerVal = val.toLowerCase();
  
  if (lowerVal.includes('full') || lowerVal === 'sunny') 
    return { label: 'Full Sun', Icon: Sun, color: 'text-orange-500', bg: 'bg-orange-50', text: '하루 종일 햇빛이 필요합니다.' };
  if (lowerVal.includes('semi') || lowerVal.includes('partial')) 
    return { label: 'Semi-Sunny', Icon: CloudSun, color: 'text-yellow-500', bg: 'bg-yellow-50', text: '반양지가 적당합니다.' };
  if (lowerVal.includes('shade')) 
    return { label: 'Full Shade', Icon: Cloud, color: 'text-slate-500', bg: 'bg-slate-50', text: '그늘진 곳을 좋아합니다.' };
    
  return { label: val, Icon: Sun, color: 'text-slate-400', bg: 'bg-slate-50', text: '' };
};

const getWaterInfo = (val) => {
  if (!val) return null;
  const lowerVal = val.toLowerCase();

  if (lowerVal.includes('daily')) 
    return { label: 'Daily', Icon: CloudRain, color: 'text-blue-500', bg: 'bg-blue-50', text: '매일 물을 주어야 합니다.' };
  if (lowerVal.includes('biweekly') || lowerVal.includes('bi-weekly')) 
    return { label: 'Bi-Weekly', Icon: Droplets, color: 'text-cyan-500', bg: 'bg-cyan-50', text: '2주에 한 번 물을 줍니다.' };
  if (lowerVal.includes('weekly')) 
    return { label: 'Weekly', Icon: Wind, color: 'text-teal-500', bg: 'bg-teal-50', text: '일주일에 한 번 물을 줍니다.' };
    
  return { label: val, Icon: Droplets, color: 'text-slate-400', bg: 'bg-slate-50', text: '' };
};

const getFragranceInfo = (val) => {
  if (val === undefined || val === null) return null;
  // Handle string "false", "true" or booleans
  const isFragrant = val === 'true' || val === true;
  
  if (isFragrant) return { label: 'Fragrant', Icon: Flower2, color: 'text-pink-500', bg: 'bg-pink-50', text: '향기가 있는 식물입니다.' };
  
  // If explicitly false or "false", show No Fragrance
  if (val === 'false' || val === false) return { label: 'No Fragrance', Icon: XCircle, color: 'text-slate-400', bg: 'bg-slate-50', text: '향기는 없습니다.' };
  
  return null;
};

const getDifficultyInfo = (val) => {
  if (!val) return null;
  return { label: val, Icon: Gauge, color: 'text-purple-500', bg: 'bg-purple-50', text: `난이도: ${val}` };
};

export default function ProductDescriptionPage({ params }) {
  // Unwrap params using React.use() for Next.js 15+ compatibility
  const { productid } = use(params);
  
  const [user, setUser] = useState(null);
  const router = useRouter();
  
  const [product, setProduct] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    async function fetchData() {
      if (!productid) return;
      setLoading(true);
      try {
        const productRef = doc(db, "Sangfum", productid);
        const productSnap = await getDoc(productRef);
        
        if (productSnap.exists()) {
          const productData = { id: productSnap.id, ...productSnap.data() };
          setProduct(productData);
          if (productData.urls && productData.urls.length > 0) {
            setMainImage(productData.urls[0]);
          }

          if (productData.product) {
            const q = query(
              collection(db, "ProductDetail"), 
              where("product", "==", productData.product)
            );
            const detailSnap = await getDocs(q);
            if (!detailSnap.empty) {
              setDetail(detailSnap.docs[0].data());
            }
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, [productid]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          <p className="text-slate-500 animate-pulse">상품 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-6">
        <div className="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center text-slate-400">
           <XCircle size={48} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">상품을 찾을 수 없습니다.</h2>
        <Link href="/" className="px-8 py-3 bg-emerald-600 text-white rounded-full hover:bg-emerald-700 transition-all font-medium shadow-lg hover:shadow-emerald-200">
          메인으로 돌아가기
        </Link>
      </div>
    );
  }

  const sunInfo = detail?.sunlight ? getSunlightInfo(detail.sunlight) : null;
  const waterInfo = detail?.waterNeeds ? getWaterInfo(detail.waterNeeds) : null;
  const fragranceInfo = detail?.fragrance ? getFragranceInfo(detail.fragrance) : null;
  const difficultyInfo = detail?.difficulty ? getDifficultyInfo(detail.difficulty) : null;

  const handleAddToCart = async () => {
    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }

    if (product.soldout) {
      alert("품절된 상품입니다.");
      return;
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty < 1) {
      alert("수량이 올바르지 않습니다.");
      return;
    }

    try {
      console.log("Adding to cart for user:", user.uid);
      const cartRef = collection(db, "Cart");
      const q = query(cartRef, where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        console.log("Creating new cart");
        await addDoc(cartRef, {
          userId: user.uid,
          userName: user.displayName || user.email || "Unknown",
          items: [{
            id: product.id,
            name: product.product || "Unknown Product",
            price: Number(product.price) || 0,
            quantity: qty,
            image: mainImage || "",
            size: product.size || ""
          }],
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } else {
        console.log("Updating existing cart");
        const cartDoc = querySnapshot.docs[0];
        const currentItems = cartDoc.data().items || [];
        
        const existingItemIndex = currentItems.findIndex(item => item.id === product.id);
        let newItems = [...currentItems];
        
        if (existingItemIndex > -1) {
          // Ensure we treat the existing item as a new object to avoid mutation issues
          newItems[existingItemIndex] = {
            ...newItems[existingItemIndex],
            quantity: Number(newItems[existingItemIndex].quantity || 0) + qty
          };
        } else {
          newItems.push({
            id: product.id,
            name: product.product || "Unknown Product",
            price: Number(product.price) || 0,
            quantity: qty,
            image: mainImage || "",
            size: product.size || ""
          });
        }

        await updateDoc(doc(db, "Cart", cartDoc.id), {
          items: newItems,
          updatedAt: new Date()
        });
      }

      alert(`${product.product} ${qty}개가 장바구니에 추가되었습니다.`);
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert(`장바구니 추가 중 오류가 발생했습니다: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      {/* Header Navigation */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-slate-600 hover:text-emerald-700 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">나가기</span>
          </Link>
          <div className="font-bold text-lg text-slate-800 truncate max-w-xs md:max-w-md opacity-0 md:opacity-100 transition-opacity">
            {product.product}
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-400 hover:text-red-500 transition-colors">
              <Heart className="w-6 h-6" />
            </button>
            <button className="p-2 text-slate-400 hover:text-blue-500 transition-colors">
              <Share2 className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-8">
            
            {/* Left Column: Image Gallery */}
            <div className="p-6 sm:p-8 lg:p-10 bg-slate-50/50">
              <div className="sticky top-24 space-y-4">
                <ImageZoom src={mainImage} alt={product.product} soldout={product.soldout} />
                
                {product.urls && product.urls.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto py-2 scrollbar-thin scrollbar-thumb-slate-200 pb-4">
                    {product.urls.map((url, idx) => (
                      <button 
                        key={idx}
                        onClick={() => setMainImage(url)}
                        className={`relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                          mainImage === url 
                            ? 'border-emerald-500 ring-2 ring-emerald-500/20 grayscale-0' 
                            : 'border-transparent hover:border-emerald-300 grayscale opacity-70 hover:opacity-100 hover:grayscale-0'
                        }`}
                      >
                        <Image src={url} alt={`View ${idx + 1}`} fill className="object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Product Info */}
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col h-full bg-white">
              <div className="mb-6">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wide rounded-full">
                    {product.branch || '허브'}
                  </span>
                  {product.size && (
                     <span className="px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wide rounded-full">
                      {product.size}
                    </span>
                  )}
                  {product.recommended && (
                     <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold uppercase tracking-wide rounded-full flex items-center gap-1">
                      ★ 추천
                    </span>
                  )}
                </div>
                
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
                  {product.product}
                </h1>

                {/* Price Section */}
                <div className="flex items-end gap-3 mb-8 pb-8 border-b border-slate-100">
                   {user ? (
                     typeof product.price === 'number' ? (
                       <div className="flex items-baseline gap-1">
                          <span className="text-4xl font-black text-emerald-600">₩{product.price.toLocaleString()}</span>
                          <span className="text-xl font-medium text-slate-400">원</span>
                       </div>
                     ) : (
                       <span className="text-2xl font-bold text-slate-400">가격 문의</span>
                     )
                   ) : (
                      <div className="flex items-center gap-2 text-slate-500 bg-slate-100 px-4 py-3 rounded-xl w-full">
                        <span className="font-semibold">가격 정보는 로그인 후 확인 가능합니다</span>
                      </div>
                   )}
                </div>

                {/* Features / Icons */}
                {detail ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                    {sunInfo && <FeatureCard info={sunInfo} title="햇빛" />}
                    {waterInfo && <FeatureCard info={waterInfo} title="물주기" />}
                    {fragranceInfo && <FeatureCard info={fragranceInfo} title="향기" />}
                    {difficultyInfo && <FeatureCard info={difficultyInfo} title="난이도" />}
                  </div>
                ) : (
                   <div className="bg-slate-50 rounded-2xl p-6 text-center border dashed border-slate-200 mb-8">
                     <p className="text-slate-400 font-medium"> 상세 식물 정보가 곧 업데이트 됩니다.</p>
                   </div>
                )}

                {/* Short Description */}
                <div className="prose prose-slate prose-lg text-slate-600 mb-8 leading-relaxed">
                   <p>
                     {detail?.description 
                       ? (detail.description.length > 180 ? detail.description.substring(0, 180) + "..." : detail.description)
                       : "건강하게 자란 허브를 만나보세요. 신선함을 그대로 전해드립니다."
                     }
                   </p>
                </div>

                {/* Actions Box */}
                <div className="mt-auto bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-bold text-slate-700">수량 선택</span>
                    <div className="flex items-center bg-white rounded-lg border border-slate-200 shadow-sm">
                      <button 
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-l-lg transition-colors"
                      >
                        -
                      </button>
                      <span className="w-12 text-center font-bold text-slate-800">{quantity}</span>
                      <button 
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-r-lg transition-colors"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                     <button 
                       onClick={handleAddToCart}
                       disabled={product.soldout}
                       className={`flex-1 py-4 px-6 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:translate-y-[-2px] active:translate-y-[0px] transition-all flex items-center justify-center gap-2
                         ${product.soldout  === "soldout"
                              ? "bg-red-500 text-white cursor-not-allowed opacity-80"
                              : "bg-emerald-600 text-white hover:bg-emerald-700"
                          }
                       `}
                     >
                       {product.soldout === "soldout" ? (
                         "🚫 품절된 상품입니다"
                       ) : (
                         <>
                           <ShoppingCart className="w-5 h-5" />
                           {(product.price && typeof product.price === 'number') 
                             ? `${(product.price * quantity).toLocaleString()}원 담기`
                             : '장바구니 담기'}
                         </>
                       )}
                     </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Info Tabs Section */}
        <div className="mt-12 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden min-h-[400px]">
          <div className="flex border-b border-slate-100 overflow-x-auto">
            <button
              onClick={() => setActiveTab('description')}
              className={`flex-1 text-center py-5 font-bold text-lg min-w-[150px] transition-colors relative
                ${activeTab === 'description' ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}
              `}
            >
              상세 설명
              {activeTab === 'description' && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500" />
              )}
            </button>
            <button
               onClick={() => setActiveTab('shipping')}
               className={`flex-1 text-center py-5 font-bold text-lg min-w-[150px] transition-colors relative
                ${activeTab === 'shipping' ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'}
              `}
            >
               배송/반품 안내
               {activeTab === 'shipping' && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-emerald-500" />
              )}
            </button>
          </div>
          
          <div className="p-8 sm:p-12">
            {activeTab === 'description' && (
              <div className="animate-fade-in">
                 {detail?.description ? (
                   <div className="prose prose-lg max-w-none text-slate-700 leading-relaxed whitespace-pre-wrap">
                      <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <span className="w-1.5 h-8 bg-emerald-500 rounded-full inline-block"></span>
                        상품 상세 정보
                      </h3>
                     {detail.description}
                   </div>
                 ) : (
                   <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                     <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                       <Wind className="w-8 h-8 opacity-50" />
                     </div>
                     <p className="font-medium">등록된 상세 설명이 없습니다.</p>
                   </div>
                 )}
              </div>
            )}
            
            {activeTab === 'shipping' && (
              <div className="animate-fade-in prose prose-lg max-w-none text-slate-700">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <span className="w-1.5 h-8 bg-emerald-500 rounded-full inline-block"></span>
                  배송 및 반품 안내
                </h3>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                   <ul className="space-y-3 list-disc pl-5">
                      <li>오후 2시 이전 주문 시 당일 발송됩니다. (공휴일 제외)</li>
                      <li>생물 특성상 단순 변심에 의한 교환/반품은 불가할 수 있습니다.</li>
                      <li>배송 중 파손이나 식물 상태 이상 시 수령 후 24시간 이내 연락 부탁드립니다.</li>
                      <li>제주도 및 도서산간 지역은 추가 배송비가 발생할 수 있습니다.</li>
                   </ul>
                </div>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}

// Sub Components

function FeatureCard({ info, title }) {
  const { Icon, color, bg, label } = info;
  return (
    <div className={`
      flex flex-col items-center justify-center p-4 rounded-2xl gap-2 transition-all duration-300
      ${bg} border border-transparent hover:border-emerald-100 hover:shadow-md
    `}>
      <div className={`p-2.5 bg-white rounded-full shadow-sm ring-1 ring-white/50 ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="text-center">
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</div>
        <div className="font-bold text-slate-700 text-sm sm:text-base leading-tight break-keep">{label}</div>
      </div>
    </div>
  )
}

function ImageZoom({ src, alt, soldout }) {
  const [showZoom, setShowZoom] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const imgRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!imgRef.current) return;
    const { left, top, width, height } = imgRef.current.getBoundingClientRect();
    
    // Calculate percentage position
    let x = ((e.pageX - left) / width) * 100;
    let y = ((e.pageY - top) / height) * 100;
    
    // Clamp values
    x = Math.max(0, Math.min(100, x));
    y = Math.max(0, Math.min(100, y));

    setPosition({ x, y });
    setCursorPos({ x: e.pageX - left, y: e.pageY - top });
  };

  return (
    <div 
      className="relative w-full aspect-[4/5] sm:aspect-square bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 group cursor-crosshair"
      onMouseEnter={() => setShowZoom(true)}
      onMouseLeave={() => setShowZoom(false)}
      onMouseMove={handleMouseMove}
      ref={imgRef}
    >
      <Image 
        src={src} 
        alt={alt} 
        fill 
        className={`object-cover transition-transform duration-500 ${showZoom ? 'scale-105' : 'scale-100'}`}
      />
      
      {/* Sold Out Overlay */}
      {soldout === "soldout" && (
        <div className="absolute inset-0 bg-black/50 z-20 flex items-center justify-center">
          <span className="text-white border-2 border-white px-6 py-2 rounded-lg font-bold text-xl uppercase tracking-widest">
            Sold Out
          </span>
        </div>
      )}

      {/* Zoom Lens Effect Overlay */}
      {showZoom && !soldout && (
        <div 
          className="absolute inset-0 pointer-events-none z-10 hidden sm:block"
          style={{
            backgroundImage: `url(${src})`,
            backgroundPosition: `${position.x}% ${position.y}%`,
            backgroundSize: '250%',
            opacity: 1,
          }}
        />
      )}
      
      {/* Mobile hint */}
      <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-2 py-1 rounded-md sm:hidden pointer-events-none">
        터치해서 확대
      </div>
    </div>
  );
}
