// components/Footer.tsx
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="bg-emerald-900 text-white py-12 mt-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Logo & Description */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Image src="/logo.gif" alt="허브다섯메" width={60} height={60} className="object-contain" />
              <span className="text-2xl font-bold">허브다섯메</span>
            </div>
            <p className="text-emerald-200 text-sm leading-relaxed">
              서울 송파구에 위치한 도매 전문 허브 농장입니다.<br />
              신선한 허브 화분과 식용 꽃을 직접 재배하여 공급합니다.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 text-emerald-100">바로가기</h4>
            <ul className="space-y-2 text-sm text-emerald-200">
              <li><a href="/estimate" className="hover:text-white transition-colors">견적서 작성</a></li>
              <li><a href="/discussion" className="hover:text-white transition-colors">자유게시판</a></li>
              <li><a href="/herb-game" className="hover:text-white transition-colors">허브게임</a></li>
              <li><a href="https://www.herbi.co.kr" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">생잎·식용꽃 주문</a></li>
            </ul>
          </div>

          {/* Business Info */}
          <div>
            <h4 className="font-semibold mb-4 text-emerald-100">사업자 정보</h4>
            <ul className="space-y-2 text-sm text-emerald-200">
              <li>대표: 조강희</li>
              <li>사업자번호: 215-90-87691</li>
              <li>주소: 서울 송파구 방이동 436-8</li>
              <li>대표전화: <a href="tel:02-430-7320" className="hover:text-white">02-430-7320</a></li>
              <li>팩스: 02-404-7320</li>
            </ul>
          </div>

          {/* Account Info */}
          <div>
            <h4 className="font-semibold mb-4 text-emerald-100">계좌 안내</h4>
            <div className="text-sm text-emerald-200">
              농협 100028-56-189340<br />
              예금주: 조강희
            </div>

            <div className="mt-6">
              <p className="text-xs text-emerald-300">택배 거래는 제공하지 않습니다.<br />직접 방문 또는 용달차 이용 (운임 착불)</p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-emerald-800 text-center text-xs text-emerald-400">
          © {new Date().getFullYear()} 허브다섯메. All rights reserved.
        </div>
      </div>
    </footer>
  );
}