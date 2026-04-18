"use client";
import { useEffect, useState, useRef } from "react";
import { db } from "../../../lib/firebase";
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, query, orderBy, where, limit } from "firebase/firestore";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { doc as docRef, getDoc } from "firebase/firestore";

type EstimateEntry = {
  product: string;
  size: string;
  totalQuantity: string;
  price: string;
  previousPrice?: string;
  timestamp: number;
};

type Estimate = {
  id: string;
  date: string;
  submittedBy: string;
  shop: string;
  etc: string;
  entries: EstimateEntry[];
  submittedTime: Date;
};

type SalesEntry = {
  product: string;
  size: string;
  price: string;
  totalQuantity: string;
  timestamp?: any;
};

type SalesDocument = {
  shop: string;
  submittedTime?: any;
  entries: SalesEntry[];
};

const SIZE_OPTIONS = ["전체", "10cm", "15cm", "18cm", "21cm", "24cm", "30cm", "특대"];

// Custom Dropdown Search Component
interface DropdownSearchProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}

function DropdownSearch({ options, value, onChange, placeholder, className = "" }: DropdownSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option: string) => {
    onChange(option);
    setSearchTerm("");
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          type="text"
          value={isOpen ? searchTerm : value}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm lg:text-base"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm lg:text-base"
        >
          ▼
        </button>
      </div>
      
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <div
                key={index}
                onClick={() => handleSelect(option)}
                className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm lg:text-base"
              >
                {option}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-gray-500 text-sm lg:text-base">검색 결과가 없습니다</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function EstimatePage() {
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [filteredEstimates, setFilteredEstimates] = useState<Estimate[]>([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [userName, setUserName] = useState("");
  const [loggedInUserName, setLoggedInUserName] = useState("");
  
  // Form states
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [totalQuantity, setTotalQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [etc, setEtc] = useState("");
  
  // Entry management
  const [entries, setEntries] = useState<EstimateEntry[]>([]);
  const [isEditingEntry, setIsEditingEntry] = useState(false);
  const [editingEntryIndex, setEditingEntryIndex] = useState<number | null>(null);
  const [currentEstimateId, setCurrentEstimateId] = useState<string | null>(null);
  
  // Product data
  const [productNames, setProductNames] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEstimateIndex, setSelectedEstimateIndex] = useState<number | null>(null);

  // Auth state listener
  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userDoc = await getDoc(docRef(db, "Users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setUserName(data.name || "");
          setLoggedInUserName(data.name || "");
        }
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Handle chunk loading errors
  useEffect(() => {
    const handleChunkError = (event: any) => {
      if (event.type === 'error' && event.target?.src?.includes('chunk')) {
        console.log('Chunk loading failed, retrying...');
        // Wait a bit before reloading to avoid rapid reloads
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    };

    const handleUnhandledRejection = (event: any) => {
      if (event.reason?.message?.includes('chunk') || event.reason?.message?.includes('Loading chunk')) {
        console.log('Chunk loading promise rejection detected, retrying...');
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    };

    window.addEventListener('error', handleChunkError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleChunkError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, []);

  // Fetch estimates
  useEffect(() => {
    if (loggedInUserName) {
      fetchEstimates();
    }
  }, [loggedInUserName]);

  useEffect(() => {
    fetchProductNames();
  }, [loggedInUserName]);

  // Filter estimates based on search
  useEffect(() => {
    const filtered = estimates.filter(estimate => {
      const query = searchQuery.toLowerCase();
      return (
        estimate.shop.toLowerCase().includes(query) ||
        estimate.date.toLowerCase().includes(query) ||
        estimate.submittedBy.toLowerCase().includes(query) ||
        estimate.etc.toLowerCase().includes(query) ||
        estimate.entries.some(entry => 
          entry.product.toLowerCase().includes(query)
        )
      );
    });
    setFilteredEstimates(filtered);
  }, [searchQuery, estimates]);

  // Price autofill functions
  const getMostRecentPrice = async (shop: string, product: string, size: string): Promise<string | null> => {
    try {
      console.log(`🔍 Searching for price: Shop=${shop}, Product=${product}, Size=${size}`);
      
      // Helper function to convert timestamp to Date
      const convertToDate = (timestamp: any): Date | null => {
        if (!timestamp) return null;
        
        try {
          if (timestamp instanceof Date) return timestamp;
          if (typeof timestamp === 'string') {
            // Handle Firestore timestamp strings like "2 August 2025 at 10:01:35 UTC+9"
            const parsed = new Date(timestamp);
            if (!isNaN(parsed.getTime())) return parsed;
          }
          if (typeof timestamp === 'number') {
            // Handle Unix timestamps
            return new Date(timestamp);
          }
          if (timestamp.toDate && typeof timestamp.toDate === 'function') {
            // Handle Firestore Timestamp objects
            return timestamp.toDate();
          }
          return null;
        } catch (error) {
          console.log(`⚠️ Could not convert timestamp:`, timestamp, error);
          return null;
        }
      };
      
      // Query Sales collection for the specific shop
      const q = query(
        collection(db, "Sales"),
        where("shop", "==", shop)
      );
      
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        console.log(`📊 Found ${querySnapshot.docs.length} sales documents for shop: ${shop}`);
        
        // Search through all documents and their entries arrays or top-level fields
        let bestMatch: SalesEntry | null = null;
        let bestTimestamp: any = null;
        
        querySnapshot.docs.forEach((doc) => {
          const data = doc.data();
          
          // Check if this document has the old structure (entries array) or new structure (top-level fields)
          if (data.entries && Array.isArray(data.entries)) {
            // Old structure with entries array
            data.entries.forEach((entry: any) => {
              if (entry.product === product && entry.size === size) {
                console.log(`✅ Found matching entry: Product=${entry.product}, Size=${entry.size}, Price=${entry.price}`);
                
                // Check if this is the most recent (based on submittedTime)
                const entryTimestamp = convertToDate(data.submittedTime);
                if (!bestMatch || (entryTimestamp && (!bestTimestamp || entryTimestamp > bestTimestamp))) {
                  bestMatch = entry;
                  bestTimestamp = entryTimestamp;
                }
              }
            });
          } else if (data.product === product && data.size === size) {
            // New structure with top-level fields
            console.log(`✅ Found matching document: Product=${data.product}, Size=${data.size}, Price=${data.price}`);
            
            // Check if this is the most recent (based on submittedTime)
            const entryTimestamp = convertToDate(data.submittedTime);
            if (!bestMatch || (entryTimestamp && (!bestTimestamp || entryTimestamp > bestTimestamp))) {
              bestMatch = { 
                product: data.product, 
                size: data.size, 
                price: data.price, 
                totalQuantity: data.totalQuantity || "0" 
              };
              bestTimestamp = entryTimestamp;
            }
          }
        });
        
        if (bestMatch) {
          const foundPrice = (bestMatch as SalesEntry).price?.toString();
          console.log(`💰 Using shop-specific price: ${foundPrice} from ${shop}`);
          return foundPrice;
        } else {
          console.log(`❌ No matching product/size found in shop ${shop} sales`);
        }
      } else {
        console.log(`❌ No sales documents found for shop: ${shop}`);
      }
      
      return null;
    } catch (error) {
      console.error("❌ Error fetching most recent price:", error);
      return null;
    }
  };

  const getMostRecentPriceFromAnyShop = async (product: string, size: string): Promise<string | null> => {
    try {
      console.log(`🔍 Searching for market price: Product=${product}, Size=${size}`);
      
      // Helper function to convert timestamp to Date
      const convertToDate = (timestamp: any): Date | null => {
        if (!timestamp) return null;
        
        try {
          if (timestamp instanceof Date) return timestamp;
          if (typeof timestamp === 'string') {
            // Handle Firestore timestamp strings like "2 August 2025 at 10:01:35 UTC+9"
            const parsed = new Date(timestamp);
            if (!isNaN(parsed.getTime())) return parsed;
          }
          if (typeof timestamp === 'number') {
            // Handle Unix timestamps
            return new Date(timestamp);
          }
          if (timestamp.toDate && typeof timestamp.toDate === 'function') {
            // Handle Firestore Timestamp objects
            return timestamp.toDate();
          }
          return null;
        } catch (error) {
          console.log(`⚠️ Could not convert timestamp:`, timestamp, error);
          return null;
        }
      };
      
      // Query all Sales documents
      const q = query(collection(db, "Sales"));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        console.log(`📊 Found ${querySnapshot.docs.length} total sales documents`);
        
        // Search through all documents and their entries arrays or top-level fields
        let bestMatch: { product: string; size: string; price: string; totalQuantity: string; shop: string; submittedTime: any } | null = null;
        let bestTimestamp: any = null;
        
        querySnapshot.docs.forEach((doc) => {
          const data = doc.data();
          
          // Check if this document has the old structure (entries array) or new structure (top-level fields)
          if (data.entries && Array.isArray(data.entries)) {
            // Old structure with entries array
            data.entries.forEach((entry: any) => {
              if (entry.product === product && entry.size === size) {
                console.log(`✅ Found matching entry: Shop=${data.shop}, Product=${entry.product}, Size=${entry.size}, Price=${entry.price}`);
                
                // Check if this is the most recent (based on submittedTime)
                const entryTimestamp = convertToDate(data.submittedTime);
                if (!bestMatch || (entryTimestamp && (!bestTimestamp || entryTimestamp > bestTimestamp))) {
                  bestMatch = { 
                    product: entry.product, 
                    size: entry.size, 
                    price: entry.price, 
                    totalQuantity: entry.totalQuantity,
                    shop: data.shop, 
                    submittedTime: entryTimestamp 
                  };
                  bestTimestamp = entryTimestamp;
                }
              }
            });
          } else if (data.product === product && data.size === size) {
            // New structure with top-level fields
            console.log(`✅ Found matching document: Shop=${data.shop}, Product=${data.product}, Size=${data.size}, Price=${data.price}`);
            
            // Check if this is the most recent (based on submittedTime)
            const entryTimestamp = convertToDate(data.submittedTime);
            if (!bestMatch || (entryTimestamp && (!bestTimestamp || entryTimestamp > bestTimestamp))) {
              bestMatch = { 
                product: data.product, 
                size: data.size, 
                price: data.price, 
                totalQuantity: data.totalQuantity || "0",
                shop: data.shop, 
                submittedTime: entryTimestamp 
              };
              bestTimestamp = entryTimestamp;
            }
          }
        });
        
        if (bestMatch && (bestMatch as any).price) {
          const foundPrice = (bestMatch as any).price.toString();
          console.log(`💰 Using market price: ${foundPrice} from ${(bestMatch as any).shop}`);
          return foundPrice;
        } else {
          console.log(`❌ No matching product/size found in any shop sales`);
        }
      } else {
        console.log(`❌ No sales documents found at all`);
      }
      
      return null;
    } catch (error) {
      console.error("❌ Error fetching most recent price from any shop:", error);
      return null;
    }
  };

  // Debug function to show all available prices for a product
  const debugAllPrices = async (product: string, size: string) => {
    console.log(`🔍 DEBUG: Searching ALL prices for ${product} ${size}`);
    
    try {
      // First, let's check what's actually in the Sales collection
      console.log(`🔍 Step 1: Checking Sales collection structure...`);
      const allSalesQuery = query(collection(db, "Sales"));
      const allSalesSnapshot = await getDocs(allSalesQuery);
      
      if (!allSalesSnapshot.empty) {
        console.log(`📊 Sales Collection - Total documents: ${allSalesSnapshot.docs.length}`);
        console.log(`🔍 Sample Sales document structure:`);
        const sampleDoc = allSalesSnapshot.docs[0];
        const sampleData = sampleDoc.data();
        console.log(`   Document ID: ${sampleDoc.id}`);
        console.log(`   All fields:`, Object.keys(sampleData));
        console.log(`   Sample data:`, sampleData);
        
        // Check if any documents have similar product names
        console.log(`🔍 Step 2: Looking for similar product names in Sales...`);
        allSalesSnapshot.docs.forEach((doc, index) => {
          const data = doc.data();
          if (data.product && typeof data.product === 'string') {
            console.log(`   ${index + 1}. Product: "${data.product}", Size: "${data.size}"`);
            if (data.product.includes('라벤다') || data.product.includes('Lavender')) {
              console.log(`     ⭐ Found lavender-related product: "${data.product}"`);
            }
          }
        });
      } else {
        console.log(`❌ Sales Collection is completely empty`);
      }
      
      // Now search with the specific product and size
      console.log(`🔍 Step 3: Searching Sales collection for exact match...`);
      const salesQuery = query(
        collection(db, "Sales"),
        where("product", "==", product),
        where("size", "==", size)
      );
      const salesSnapshot = await getDocs(salesQuery);
      
      if (!salesSnapshot.empty) {
        console.log(`📊 Sales Collection - Found ${salesSnapshot.docs.length} records:`);
        salesSnapshot.docs.forEach((doc, index) => {
          const data = doc.data();
          console.log(`  ${index + 1}. Shop: ${data.shop}, Price: ${data.price}, Time: ${data.submittedTime || 'no timestamp'}`);
        });
      } else {
        console.log(`❌ Sales Collection - No records found for exact match`);
        console.log(`   Searched for: product="${product}", size="${size}"`);
        
        // Try to find any documents with similar product names
        console.log(`🔍 Step 4: Trying to find documents with similar product names...`);
        const similarProducts = allSalesSnapshot.docs.filter(doc => {
          const data = doc.data();
          return data.product && data.product.toLowerCase().includes(product.toLowerCase().replace('잉글리쉬', ''));
        });
        
        if (similarProducts.length > 0) {
          console.log(`📊 Found ${similarProducts.length} documents with similar product names:`);
          similarProducts.forEach((doc, index) => {
            const data = doc.data();
            console.log(`  ${index + 1}. Product: "${data.product}", Size: "${data.size}"`);
          });
        } else {
          console.log(`❌ No similar product names found either`);
        }
      }
      
      // Search in Price collection
      console.log(`🔍 Step 5: Searching Price collection...`);
      const priceQuery = query(
        collection(db, "Price"),
        where("product", "==", product),
        where("size", "==", size)
      );
      const priceSnapshot = await getDocs(priceQuery);
      
      if (!priceSnapshot.empty) {
        console.log(`📊 Price Collection - Found ${priceSnapshot.docs.length} records:`);
        priceSnapshot.docs.forEach((doc, index) => {
          const data = doc.data();
          console.log(`  ${index + 1}. Product: ${data.product}, Size: ${data.size}`);
          console.log(`     도매(대): ${data['도매(대)']}, 도매단가: ${data['도매단가']}, 소매(대): ${data['소매(대)']}, 소매단가: ${data['소매단가']}, 소비자가: ${data['소비자가']}`);
        });
      } else {
        console.log(`❌ Price Collection - No records found`);
      }
      
    } catch (error) {
      console.error("❌ Error in debugAllPrices:", error);
    }
  };

  const getPriceFromPriceCollectionWithFallback = async (unitPrice: string, product: string, size: string): Promise<string | null> => {
    try {
      // Price field mapping based on unitPrice
      const priceFieldMapping: { [key: string]: string } = {
        '도대': '도매(대)',
        '도매': '도매단가',
        '소대': '소매(대)',
        '소매': '소매단가',
        '소비': '소비자가',
      };

      // Get the target price field based on unitPrice
      const targetPriceField = priceFieldMapping[unitPrice];
      
      if (!targetPriceField) {
        console.error(`Unknown unitPrice: ${unitPrice}`);
        return null;
      }

      // Find documents in Price collection that match product and size
      const q = query(
        collection(db, "Price"),
        where("product", "==", product),
        where("size", "==", size)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        const data = doc.data();
        
        // Try to get price from the target field
        let price = data[targetPriceField];
        
        // If the target price is 0 or null, find the nearest bigger price
        if (!price || price === 0) {
          console.log(`📍 Target price field "${targetPriceField}" is empty (${price}), searching for nearest bigger price...`);
          
          // Define price hierarchy from lowest to highest
          const priceHierarchy = [
            { field: '도매(대)', value: data['도매(대)'] || 0 },
            { field: '도매단가', value: data['도매단가'] || 0 },
            { field: '소매(대)', value: data['소매(대)'] || 0 },
            { field: '소매단가', value: data['소매단가'] || 0 },
            { field: '소비자가', value: data['소비자가'] || 0 }
          ];
          
          // Find the current price field position
          const currentIndex = priceHierarchy.findIndex(item => item.field === targetPriceField);
          
          if (currentIndex !== -1) {
            // Look for the next available bigger price
            let foundPrice = null;
            let foundField = null;
            
            // Search forward in the hierarchy for the next available price
            for (let i = currentIndex + 1; i < priceHierarchy.length; i++) {
              if (priceHierarchy[i].value && priceHierarchy[i].value > 0) {
                foundPrice = priceHierarchy[i].value;
                foundField = priceHierarchy[i].field;
                break;
              }
            }
            
            // If no bigger price found, search backward for any available price
            if (!foundPrice) {
              for (let i = currentIndex - 1; i >= 0; i--) {
                if (priceHierarchy[i].value && priceHierarchy[i].value > 0) {
                  foundPrice = priceHierarchy[i].value;
                  foundField = priceHierarchy[i].field;
                  break;
                }
              }
            }
            
            if (foundPrice) {
              console.log(`💰 Using nearest available price: ${foundField} = ${foundPrice} (original target: ${targetPriceField})`);
              price = foundPrice;
            } else {
              console.log(`❌ No available prices found in any field`);
            }
          }
        }
        
        return price?.toString() || null;
      }

      return null;
    } catch (error) {
      console.error("Error fetching price from Price collection:", error);
      return null;
    }
  };

  const autofillPrice = async () => {
    if (!loggedInUserName || !selectedProduct || !selectedSize) {
      alert("상품과 규격을 선택해주세요.");
      return;
    }

    if (!totalQuantity) {
      alert("수량을 입력해주세요.");
      return;
    }

    console.log(`🚀 Starting price autofill for: ${selectedProduct} ${selectedSize} (Shop: ${loggedInUserName})`);

    try {
      // Step 1: Try to get most recent price from Sales collection for the logged-in shop
      console.log(`📍 Step 1: Searching shop-specific sales data...`);
      let price = await getMostRecentPrice(loggedInUserName, selectedProduct, selectedSize);
      
      if (price) {
        console.log(`💰 Step 1 SUCCESS: Using shop-specific price: ${price}`);
        setPrice(price);
        return;
      }

      // Step 2: Get logged-in user's unitPrice from shopDetails collection
      console.log(`📍 Step 2: Searching shopDetails for unitPrice...`);
      let unitPrice = null;
      
      // Find shopDetails document where 거래처명 matches the logged-in user's name
      const shopDetailsQuery = query(
        collection(db, "shopDetails"),
        where("거래처명", "==", loggedInUserName)
      );
      const shopDetailsSnapshot = await getDocs(shopDetailsQuery);
      
      if (!shopDetailsSnapshot.empty) {
        const shopDetailsDoc = shopDetailsSnapshot.docs[0];
        const shopData = shopDetailsDoc.data();
        unitPrice = shopData.unitPrice;
        console.log(`📋 Found unitPrice in shopDetails: ${unitPrice}`);
      } else {
        console.log(`❌ No shopDetails found for: ${loggedInUserName}`);
      }

      // Step 3: If unitPrice found, get price from Price collection using unitPrice
      if (unitPrice) {
        console.log(`📍 Step 3: Searching Price collection with unitPrice: ${unitPrice}...`);
        price = await getPriceFromPriceCollectionWithFallback(unitPrice, selectedProduct, selectedSize);
        
        if (price) {
          console.log(`💰 Step 3 SUCCESS: Using catalog price: ${price}`);
          setPrice(price);
          return;
        } else {
          console.log(`❌ No catalog price found for unitPrice: ${unitPrice}`);
        }
      }

      // Step 4: If no unitPrice found in shopDetails, use "소대" (소매대) as default fallback
      if (!unitPrice) {
        console.log(`📍 Step 4: No unitPrice found in shopDetails, using "소대" as default fallback...`);
        price = await getPriceFromPriceCollectionWithFallback("소대", selectedProduct, selectedSize);
        
        if (price) {
          console.log(`💰 Step 4 SUCCESS: Using default "소대" price: ${price}`);
          setPrice(price);
          return;
        } else {
          console.log(`❌ No catalog price found for default "소대"`);
        }
      }

      // If no price found, show message
      console.log(`❌ No price found from any source`);
      alert("해당 상품의 가격 정보를 찾을 수 없습니다.");
    } catch (error) {
      console.error("❌ Error in autofill price:", error);
      alert("가격 자동입력 중 오류가 발생했습니다.");
    }
  };



  const fetchEstimates = async () => {
    setLoading(true);
    try {
      // Only fetch estimates for the logged-in user
      // Remove orderBy to avoid composite index requirement
      const q = query(
        collection(db, "Estimates"), 
        where("shop", "==", loggedInUserName)
      );
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => {
        const docData = doc.data();
        return {
          id: doc.id,
          date: docData.date,
          submittedBy: docData.submittedBy,
          shop: docData.shop,
          etc: docData.etc,
          entries: docData.entries || [],
          submittedTime: docData.submittedTime?.toDate() || new Date(),
        };
      });
      
      // Sort the data client-side by submittedTime in descending order
      data.sort((a, b) => b.submittedTime.getTime() - a.submittedTime.getTime());
      
      setEstimates(data);
    } catch (error) {
      console.error("Error fetching estimates:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductNames = async () => {
    try {
      // First, get all products from Price collection
      const priceSnapshot = await getDocs(collection(db, "Price"));
      const allProducts = new Set<string>();
      priceSnapshot.docs.forEach(doc => {
        const product = doc.data().product;
        if (product) allProducts.add(product);
      });

      // If user is logged in, get their purchase history from Sales collection
      if (loggedInUserName) {
        try {
          console.log(`🔍 Fetching purchase history for user: ${loggedInUserName}`);
          const salesQuery = query(
            collection(db, "Sales"),
            where("shop", "==", loggedInUserName)
          );
          const salesSnapshot = await getDocs(salesQuery);
          
          if (!salesSnapshot.empty) {
            console.log(`📊 Found ${salesSnapshot.docs.length} sales documents for ${loggedInUserName}`);
            
            // Create a map to track product purchase timestamps
            const productPurchaseTimes = new Map<string, Date>();
            
            salesSnapshot.docs.forEach(doc => {
              const data = doc.data();
              
              // Helper function to convert timestamp to Date
              const convertToDate = (timestamp: any): Date | null => {
                if (!timestamp) return null;
                
                try {
                  if (timestamp instanceof Date) return timestamp;
                  if (typeof timestamp === 'string') {
                    // Handle Firestore timestamp strings like "2 August 2025 at 10:01:35 UTC+9"
                    const parsed = new Date(timestamp);
                    if (!isNaN(parsed.getTime())) return parsed;
                  }
                  if (typeof timestamp === 'number') {
                    // Handle Unix timestamps
                    return new Date(timestamp);
                  }
                  if (timestamp.toDate && typeof timestamp.toDate === 'function') {
                    // Handle Firestore Timestamp objects
                    return timestamp.toDate();
                  }
                  return null;
                } catch (error) {
                  console.log(`⚠️ Could not convert timestamp:`, timestamp, error);
                  return null;
                }
              };
              
              // Check if this document has the old structure (entries array) or new structure (top-level fields)
              if (data.entries && Array.isArray(data.entries)) {
                // Old structure with entries array
                data.entries.forEach((entry: any) => {
                  if (entry.product && entry.size) {
                    const productKey = `${entry.product}`;
                    const currentTime = productPurchaseTimes.get(productKey);
                    const submittedTime = convertToDate(data.submittedTime);
                    
                    // Keep the most recent purchase time for each product
                    if (submittedTime && (!currentTime || submittedTime > currentTime)) {
                      productPurchaseTimes.set(productKey, submittedTime);
                    }
                  }
                });
              } else if (data.product && data.size) {
                // New structure with top-level fields
                const productKey = `${data.product}`;
                const currentTime = productPurchaseTimes.get(productKey);
                const submittedTime = convertToDate(data.submittedTime);
                
                // Keep the most recent purchase time for each product
                if (submittedTime && (!currentTime || submittedTime > currentTime)) {
                  productPurchaseTimes.set(productKey, submittedTime);
                }
              }
            });
            
            console.log(`📊 Product purchase times:`, productPurchaseTimes);
            
            // Sort products by purchase recency (most recent first)
            const sortedProducts = Array.from(allProducts).sort((a, b) => {
              const timeA = productPurchaseTimes.get(a);
              const timeB = productPurchaseTimes.get(b);
              
              // Products with purchase history come first
              if (timeA && !timeB) return -1;
              if (!timeA && timeB) return 1;
              if (timeA && timeB) {
                // Sort by most recent purchase first
                return timeB.getTime() - timeA.getTime();
              }
              
              // Products without purchase history come last, sorted alphabetically
              return a.localeCompare(b);
            });
            
            console.log(`📊 Sorted ${sortedProducts.length} products by purchase history for ${loggedInUserName}`);
            console.log(`📊 First 5 products:`, sortedProducts.slice(0, 5));
            setProductNames(sortedProducts);
            return;
          } else {
            console.log(`❌ No sales documents found for user: ${loggedInUserName}`);
          }
        } catch (error) {
          console.log("⚠️ Could not fetch user's purchase history, using default sorting:", error);
        }
      }
      
      // Fallback to alphabetical sorting if no user or no purchase history
      const fallbackProducts = Array.from(allProducts).sort();
      console.log(`📊 Using fallback alphabetical sorting for ${fallbackProducts.length} products`);
      setProductNames(fallbackProducts);
      
    } catch (error) {
      console.error("Error fetching products:", error);
      setProductNames([]);
    }
  };

  const addOrUpdateEntry = () => {
    if (!totalQuantity || !selectedProduct || !selectedSize || !price) {
      alert("모든 필드를 입력해주세요.");
      return;
    }

    const newEntry: EstimateEntry = {
      product: selectedProduct,
      size: selectedSize,
      totalQuantity,
      price,
      timestamp: Date.now(),
    };

    if (isEditingEntry && editingEntryIndex !== null) {
      const updatedEntries = [...entries];
      updatedEntries[editingEntryIndex] = newEntry;
      setEntries(updatedEntries);
      setIsEditingEntry(false);
      setEditingEntryIndex(null);
    } else {
      setEntries([newEntry, ...entries]);
    }

    // Clear form
    setSelectedProduct("");
    setSelectedSize("");
    setTotalQuantity("");
    setPrice("");
  };

  const handleEntryTap = (index: number) => {
    const entry = entries[index];
    setSelectedProduct(entry.product);
    setSelectedSize(entry.size);
    setTotalQuantity(entry.totalQuantity);
    setPrice(entry.price);
    setIsEditingEntry(true);
    setEditingEntryIndex(index);
  };

  const deleteEntry = (index: number) => {
    if (confirm("이 항목을 삭제하시겠습니까?")) {
      const updatedEntries = entries.filter((_, i) => i !== index);
      setEntries(updatedEntries);
      setIsEditingEntry(false);
      setEditingEntryIndex(null);
    }
  };

  const saveEstimate = async () => {
    if (!userName || entries.length === 0) {
      alert("필수 정보를 입력해주세요.");
      return;
    }

    if (!confirm("견적서를 저장하시겠습니까?")) return;

    try {
      const estimateData = {
        submittedBy: userName,
        submittedTime: new Date(),
        date: selectedDate,
        shop: userName, // Use logged-in user's name as shop
        etc: etc,
        entries: entries,
      };

      if (currentEstimateId) {
        await setDoc(doc(db, "Estimates", currentEstimateId), estimateData);
      } else {
        await addDoc(collection(db, "Estimates"), estimateData);
      }

      alert(currentEstimateId ? "견적서가 업데이트되었습니다." : "견적서가 저장되었습니다.");
      clearForm();
      fetchEstimates();
    } catch (error) {
      console.error("Error saving estimate:", error);
      alert("저장에 실패했습니다.");
    }
  };

  const clearForm = () => {
    setCurrentEstimateId(null);
    setEtc("");
    setSelectedDate(new Date().toISOString().split('T')[0]);
    setEntries([]);
    setSelectedProduct("");
    setSelectedSize("");
    setTotalQuantity("");
    setPrice("");
    setIsEditingEntry(false);
    setEditingEntryIndex(null);
    setSelectedEstimateIndex(null);
  };

  const populateFormFromEstimate = (estimate: Estimate) => {
    setCurrentEstimateId(estimate.id);
    setEtc(estimate.etc);
    setSelectedDate(estimate.date);
    setEntries(estimate.entries);
    setSelectedProduct("");
    setSelectedSize("");
    setTotalQuantity("");
    setPrice("");
    setIsEditingEntry(false);
    setEditingEntryIndex(null);
  };

  const deleteEstimate = async (docId: string) => {
    if (!confirm("이 견적서를 삭제하시겠습니까?")) return;

    try {
      await deleteDoc(doc(db, "Estimates", docId));
      alert("견적서가 삭제되었습니다.");
      fetchEstimates();
      clearForm();
    } catch (error) {
      console.error("Error deleting estimate:", error);
      alert("삭제에 실패했습니다.");
    }
  };

  const printEstimate = (estimate: Estimate) => {
    // Create a printable version of the estimate
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const totalAmount = estimate.entries.reduce((sum, entry) => 
        sum + (parseInt(entry.totalQuantity) * parseInt(entry.price)), 0
      );

      printWindow.document.write(`
        <html>
          <head>
            <title>견적서</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; font-size: 24px; font-weight: bold; margin-bottom: 20px; }
              .info { margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .total { text-align: right; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="header">견 적 서</div>
            <div class="info">
              <p><strong>일련번호:</strong> ${estimate.id}</p>
              <p><strong>날짜:</strong> ${estimate.date}</p>
              <p><strong>상호:</strong> ${estimate.shop}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>No</th>
                  <th>품목 / 규격</th>
                  <th>수량</th>
                  <th>단가</th>
                  <th>금액</th>
                </tr>
              </thead>
              <tbody>
                ${estimate.entries.map((entry, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${entry.product} / ${entry.size}</td>
                    <td>${entry.totalQuantity}</td>
                    <td>${parseInt(entry.price).toLocaleString()}</td>
                    <td>${(parseInt(entry.totalQuantity) * parseInt(entry.price)).toLocaleString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <div class="total">
              <p>합계금액: ￦${totalAmount.toLocaleString()}</p>
            </div>
            ${estimate.etc ? `<p><strong>비고:</strong> ${estimate.etc}</p>` : ''}
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-500">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-700 mb-4">로그인이 필요합니다</h2>
          <p className="text-gray-500">견적서 기능을 사용하려면 로그인해주세요.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Pricing Information Notice */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mx-2 lg:mx-4 mt-2 lg:mt-4 rounded-r-lg">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800 mb-1">단가 안내</h3>
            <div className="text-sm text-blue-700 leading-relaxed">
              <p className="mb-2">
                <strong>허브다섯메 사무실에 등록된 상호명</strong>은 단가가 거의 맞지만, 
                <strong>등록이 안 되어 있는 경우</strong> 단가에 변동이 있을 수 있습니다.
              </p>
              <p>
                견적서 작성 후 단가가 맞지 않는 경우, <strong>허브다섯메 사무실에서 단가를 수정해 드리며</strong>, 
                이 내용은 <strong>견적서 관리 페이지에 표시됩니다</strong>.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row h-screen">
        {/* LEFT: Grid of Estimate Records */}
        <div className="flex-1 p-2 lg:p-4">
          <div className="bg-white rounded-lg shadow-lg h-full flex flex-col">
            <div className="p-2 lg:p-4 border-b">
              {/* Home Navigation */}
              <div className="flex justify-between items-center mb-4">
                <button
                  onClick={() => window.location.href = '/'}
                  className="flex items-center gap-2 px-3 lg:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm lg:text-base"
                >
                  🏠 홈으로
                </button>
                <h1 className="text-lg lg:text-xl font-bold text-gray-800">견적서 관리</h1>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 lg:gap-4 mb-4">
                <input
                  type="text"
                  placeholder="견적서 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-3 lg:px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm lg:text-base"
                />
                <button
                  onClick={fetchEstimates}
                  disabled={loading}
                  className="px-3 lg:px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 text-sm lg:text-base whitespace-nowrap"
                >
                  {loading ? "로딩..." : "새로고침"}
                </button>
              </div>
              
              {selectedEstimateIndex !== null && (
                <div className="flex gap-2 mb-4">
                  <button
                    onClick={() => populateFormFromEstimate(filteredEstimates[selectedEstimateIndex])}
                    className="px-2 lg:px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => deleteEstimate(filteredEstimates[selectedEstimateIndex].id)}
                    className="px-2 lg:px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                  >
                    삭제
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-2 lg:p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-4">
                {filteredEstimates.map((estimate, index) => (
                  <div
                    key={estimate.id}
                    onClick={() => setSelectedEstimateIndex(index)}
                    className={`p-3 lg:p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedEstimateIndex === index ? 'bg-green-100 border-green-300' : 'bg-white border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="text-xs lg:text-sm font-semibold text-blue-600">
                        {estimate.date}
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          printEstimate(estimate);
                        }}
                        className="text-gray-500 hover:text-gray-700 text-sm lg:text-base"
                      >
                        🖨️
                      </button>
                    </div>
                    <div className="text-xs lg:text-sm text-blue-600 mb-2">
                      {estimate.shop} {estimate.etc && `| ${estimate.etc}`}
                    </div>
                    <div className="space-y-1">
                      {/* Header row */}
                      <div className="grid grid-cols-12 gap-1 lg:gap-2 text-xs lg:text-xs font-medium text-gray-600 border-b border-gray-200 pb-1">
                        <span className="col-span-1 text-center">No</span>
                        <span className="col-span-3 text-center">품목</span>
                        <span className="col-span-2 text-center">규격</span>
                        <span className="col-span-2 text-center">수량</span>
                        <span className="col-span-2 text-center">단가</span>
                        <span className="col-span-2 text-center">금액</span>
                      </div>
                      {estimate.entries.slice(0, 3).map((entry, entryIndex) => (
                        <div key={entryIndex} className="grid grid-cols-12 gap-1 lg:gap-2 text-xs lg:text-sm items-center">
                          <span className="col-span-1 bg-blue-100 text-blue-800 px-1 lg:px-2 py-1 rounded text-xs font-bold text-center">
                            {entryIndex + 1}
                          </span>
                          <span className="col-span-3 truncate">{entry.product}</span>
                          <span className="col-span-2 text-center">{entry.size}</span>
                          <span className="col-span-2 text-center">{entry.totalQuantity}</span>
                          <span className="col-span-2 text-green-600 font-medium text-right">
                            ￦{parseInt(entry.price).toLocaleString()}
                            {entry.previousPrice && parseInt(entry.previousPrice) !== parseInt(entry.price) && (
                              <span className="text-blue-600 ml-1">
                                ({parseInt(entry.previousPrice).toLocaleString()})
                              </span>
                            )}
                          </span>
                          <span className="col-span-2 text-blue-600 font-bold text-right">
                            ￦{(parseInt(entry.totalQuantity) * parseInt(entry.price)).toLocaleString()}
                          </span>
                        </div>
                      ))}
                      {estimate.entries.length > 3 && (
                        <div className="text-xs text-gray-500">
                          +{estimate.entries.length - 3}개 더...
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Estimate Submit Form */}
        <div className="w-full lg:w-[420px] p-2 lg:p-4">
          <div className="bg-white rounded-lg shadow-lg h-full flex flex-col">
            <div className="bg-purple-600 text-white p-3 lg:p-4 rounded-t-lg">
              <h2 className="text-base lg:text-lg font-semibold text-center">견적서 작성</h2>
            </div>

            <div className="flex-1 overflow-auto p-3 lg:p-4 space-y-3 lg:space-y-4">
              {/* Date Selection */}
              <div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm lg:text-base"
                />
              </div>

              {/* Product Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <DropdownSearch
                  options={productNames}
                  value={selectedProduct}
                  onChange={setSelectedProduct}
                  placeholder="품목선택"
                  className="text-sm lg:text-base"
                />
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm lg:text-base"
                >
                  <option value="">규격선택</option>
                  {SIZE_OPTIONS.slice(1).map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>

              {/* Quantity and Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="수량"
                  value={totalQuantity}
                  min="0"
                  onChange={(e) => {
                    const value = e.target.value;
                    // Prevent negative values
                    if (parseInt(value) < 0) {
                      setTotalQuantity("0");
                    } else {
                      setTotalQuantity(value);
                    }
                  }}
                  className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm lg:text-base"
                />
                <div className="relative">
                  <input
                    type="number"
                    placeholder="단가 (자동입력)"
                    value={price}
                    readOnly
                    className="w-full px-3 py-2 pr-12 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50 text-sm lg:text-base text-right font-medium"
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                    <button
                      onClick={autofillPrice}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      title="가격 자동입력"
                    >
                      🔍
                    </button>
                  </div>
                </div>
              </div>

              {/* Add/Update Button */}
              <button
                onClick={addOrUpdateEntry}
                className="w-full px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm lg:text-base"
              >
                {isEditingEntry ? '수정' : '추가'}
              </button>

              {/* Notes */}
              <textarea
                placeholder="비고"
                value={etc}
                onChange={(e) => setEtc(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-400 text-sm lg:text-base"
              />

              {/* Save and Clear Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={saveEstimate}
                  className="px-3 lg:px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm lg:text-base"
                >
                  저장
                </button>
                <button
                  onClick={clearForm}
                  className="px-3 lg:px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm lg:text-base"
                >
                  초기화
                </button>
              </div>

              {/* Entries List */}
              <div className="flex-1 overflow-auto">
                <h3 className="font-semibold mb-2 text-sm lg:text-base">추가된 항목</h3>
                <div className="space-y-2">
                  {entries.map((entry, index) => (
                    <div
                      key={entry.timestamp}
                      onClick={() => handleEntryTap(index)}
                      className="p-2 lg:p-3 border rounded cursor-pointer hover:bg-gray-50"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1 lg:gap-2 flex-1 min-w-0">
                          <span className="bg-blue-100 text-blue-800 px-1 lg:px-2 py-1 rounded text-xs font-bold flex-shrink-0">
                            {index + 1}
                          </span>
                          <span className="truncate text-sm lg:text-base">{entry.product} {entry.size}</span>
                        </div>
                        <div className="text-xs lg:text-sm text-gray-600 flex-shrink-0 ml-2">
                          {entry.totalQuantity}개 × {parseInt(entry.price).toLocaleString()}원
                        </div>
                      </div>
                      {editingEntryIndex === index && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteEntry(index);
                          }}
                          className="mt-2 text-red-600 text-xs lg:text-sm hover:text-red-800"
                        >
                          삭제
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Total Price Display */}
                {entries.length > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-blue-800 text-sm lg:text-base">총 견적 금액:</span>
                      <span className="text-base lg:text-lg font-bold text-blue-800">
                        ￦{entries.reduce((total, entry) => 
                          total + (parseInt(entry.totalQuantity) * parseInt(entry.price)), 0
                        ).toLocaleString()}원
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 