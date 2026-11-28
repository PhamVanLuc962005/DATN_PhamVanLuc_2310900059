'use client';

import { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RecommendedPlants, { RecommendedPlantItem } from '@/components/RecommendedPlants';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  RotateCcw, 
  Home, 
  Sun, 
  Droplets, 
  HeartHandshake, 
  Gift, 
  DollarSign,
  Compass,
  Check
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface SurveyOption {
  value: string;
  label: string;
  desc: string;
  icon: string;
}

interface Question {
  id: string;
  key: string;
  title: string;
  subtitle: string;
  options: SurveyOption[];
}

const QUESTIONS: Question[] = [
  {
    id: '1',
    key: 'space',
    title: 'Bạn dự định đặt chậu cây cảnh ở không gian nào?',
    subtitle: 'Mỗi vị trí có diện tích và luồng khí khác nhau, quyết định kích thước chậu phù hợp.',
    options: [
      { value: 'DESK', label: 'Bàn làm việc / Bàn học', desc: 'Chậu mini, gọn gàng, giảm bức xạ màn hình máy tính', icon: '💻' },
      { value: 'LIVING_ROOM', label: 'Phòng khách / Góc sofa', desc: 'Dáng cây sang trọng, tạo điểm nhấn phong thủy cho căn hộ', icon: '🛋️' },
      { value: 'BALCONY', label: 'Ban công / Bệ cửa sổ', desc: 'Nơi đón nắng tự nhiên dồi dào, không khí thông thoáng', icon: '☀️' },
      { value: 'BEDROOM', label: 'Phòng ngủ kín đáo', desc: 'Cần cây nhả oxy ban đêm (Cơ chế CAM) và an toàn sức khỏe', icon: '🛏️' },
    ],
  },
  {
    id: '2',
    key: 'light',
    title: 'Điều kiện ánh sáng tự nhiên tại vị trí đặt cây ra sao?',
    subtitle: 'Ánh sáng là nguồn dinh dưỡng số 1 cho sự quang hợp của cây cảnh.',
    options: [
      { value: 'LOW_LIGHT', label: 'Ánh sáng yếu / Đèn huỳnh quang', desc: 'Phòng kín, không có ánh nắng mặt trời trực tiếp', icon: '💡' },
      { value: 'PARTIAL_SHADE', label: 'Bóng râm bán phần / Nắng dịu', desc: 'Ánh sáng nhẹ chiếu vào phòng khoảng 1-2 tiếng mỗi ngày', icon: '🌤️' },
      { value: 'BRIGHT_INDIRECT', label: 'Sáng tự nhiên gián tiếp', desc: 'Gần cửa sổ lớn có rèm che, sáng sủa nhưng không rát lá', icon: '🪟' },
      { value: 'DIRECT_SUN', label: 'Nắng gắt trực tiếp', desc: 'Ban công ngoài trời, nhận ánh nắng mạnh trên 4 tiếng/ngày', icon: '🌞' },
    ],
  },
  {
    id: '3',
    key: 'water',
    title: 'Thời gian bạn có thể dành để tưới nước & chăm sóc cây?',
    subtitle: 'Giúp Mộc Viên chọn loài cây có chu kỳ trữ nước phù hợp với lịch trình của bạn.',
    options: [
      { value: 'LOW', label: 'Bận rộn, ít thời gian tưới', desc: 'Chỉ tưới 1 - 2 tuần/lần, thích cây thân mọng nước bền bỉ', icon: '⏳' },
      { value: 'MEDIUM', label: 'Trung bình, thảnh thơi vừa phải', desc: 'Có thể tưới 2 - 3 ngày/lần khi bề mặt đất khô ráo', icon: '💧' },
      { value: 'HIGH', label: 'Thích chăm sóc mỗi ngày', desc: 'Yêu thích việc ngắm nghía, phun sương lá cây hàng ngày', icon: '🌿' },
    ],
  },
  {
    id: '4',
    key: 'care',
    title: 'Kinh nghiệm trồng và chăm sóc cây cảnh của bạn?',
    subtitle: 'Để Mộc Viên đề xuất cây cảnh có độ khó vừa sức nhất với bạn.',
    options: [
      { value: 'EASY', label: 'Mới bắt đầu (Người mới tập chơi)', desc: 'Cần cây "bất tử", sống dai, khó bị thối gốc hay vàng lá', icon: '🌱' },
      { value: 'MODERATE', label: 'Đã có kinh nghiệm cơ bản', desc: 'Biết cách cắt tỉa cành, lau lá và bón phân định kỳ', icon: '🪴' },
      { value: 'EXPERT', label: 'Người yêu cây chuyên nghiệp', desc: 'Thích thử thách với các dòng kiểng lá, đột biến đặc sắc', icon: '👑' },
    ],
  },
  {
    id: '5',
    key: 'goal',
    title: 'Mục đích chính bạn tìm kiếm chậu cây cảnh này?',
    subtitle: 'Tiêu chí ưu tiên để thuật toán AI gán trọng số phù hợp cho bạn.',
    options: [
      { value: 'AIR_PURIFYING', label: 'Thanh lọc không khí & Bụi mịn', desc: 'Tiêu chuẩn NASA lọc độc tố Benzen, Formaldehyde', icon: '🍃' },
      { value: 'PHONG_THUY', label: 'Phong thủy chiêu tài hút lộc', desc: 'Tăng cường vượng khí, thuận lợi công việc và sự nghiệp', icon: '🎋' },
      { value: 'DECORATION', label: 'Decor thư giãn & Tươi mới không gian', desc: 'Tạo cảm giác xanh mát, giảm căng thẳng khi làm việc', icon: '✨' },
      { value: 'GIFT', label: 'Làm quà tặng tân gia / Khai trương', desc: 'Ý nghĩa chúc may mắn, kiểu dáng trang nhã lịch sự', icon: '🎁' },
    ],
  },
  {
    id: '6',
    key: 'budget',
    title: 'Khoảng ngân sách dự kiến của bạn cho chậu cây?',
    subtitle: 'Mộc Viên cung cấp cây cảnh từ mini để bàn đến cây nội thất cao cấp.',
    options: [
      { value: 'UNDER_200K', label: 'Tiết kiệm (Dưới 200.000₫)', desc: 'Chậu cây mini để bàn, sen đá, xương rồng nhỏ xinh', icon: '🏷️' },
      { value: '200K_450K', label: 'Phổ biến (200.000₫ - 450.000₫)', desc: 'Cây để bàn tầm trung kèm chậu gốm sứ trang nhã', icon: '🪴' },
      { value: 'OVER_450K', label: 'Cao cấp (Trên 450.000₫)', desc: 'Cây kiểng phòng khách bề thế, thế cây phong thủy tuyển chọn', icon: '⭐' },
    ],
  },
];

export default function SurveyWizardPage() {
  const { token, isAuthenticated } = useAuthStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({
    space: 'DESK',
    light: 'PARTIAL_SHADE',
    water: 'LOW',
    care: 'EASY',
    goal: 'AIR_PURIFYING',
    budget: '200K_450K',
  });

  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState<RecommendedPlantItem[] | null>(null);

  const currentQuestion = QUESTIONS[currentStep];
  const progressPercent = Math.round(((currentStep + 1) / QUESTIONS.length) * 100);

  const handleSelectOption = (value: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.key]: value }));
  };

  const handleNext = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleCompleteSurvey();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCompleteSurvey = async () => {
    try {
      setAnalyzing(true);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const authToken = token || localStorage.getItem('mocvien_access_token');
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const res = await fetch('http://localhost:5000/api/survey/submit', {
        method: 'POST',
        headers,
        body: JSON.stringify({ answers }),
      });

      const data = await res.json();
      if (data.success && data.data?.recommendations) {
        // Đợi 1 giây để người dùng trải nghiệm hiệu ứng tính toán AI
        setTimeout(() => {
          setResults(data.data.recommendations);
          setAnalyzing(false);
        }, 1200);
      } else {
        setAnalyzing(false);
      }
    } catch (err) {
      console.error('Lỗi khi gửi bài khảo sát:', err);
      setAnalyzing(false);
    }
  };

  const handleResetSurvey = () => {
    setResults(null);
    setCurrentStep(0);
  };

  return (
    <div className="min-h-screen bg-[#FBFDFB] flex flex-col justify-between">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* 1. ANALYZING TRANSITION SCREEN */}
        {analyzing ? (
          <div className="py-24 text-center max-w-lg mx-auto space-y-6">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-200 animate-ping opacity-30"></div>
              <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-[#2D5A27] flex items-center justify-center text-[#2D5A27] shadow-xl">
                <Sparkles className="w-8 h-8 animate-pulse text-emerald-600" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-slate-900">
                Đang Kích Hoạt Thuật Toán AI...
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Mô hình Scikit-Learn đang ánh xạ câu trả lời của bạn thành Vector 17 chiều và tính toán độ tương đồng Cosine Similarity với kho cây cảnh Mộc Viên.
              </p>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Đã chuẩn hóa tiêu chí: {answers.space} • {answers.light} • {answers.water}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Đo góc tương đồng Cosine Pairwise trên ma trận cây cảnh</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
                <span>Trích xuất Top cây cảnh có điểm số Match cao nhất...</span>
              </div>
            </div>
          </div>
        ) : results ? (
          /* 2. SURVEY RESULTS SCREEN */
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* SUCCESS BANNER */}
            <div className="bg-gradient-to-r from-[#2D5A27] to-emerald-800 text-white p-6 sm:p-8 rounded-3xl shadow-lg relative overflow-hidden">
              <div className="relative z-10 max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-emerald-100 text-xs font-bold backdrop-blur-md">
                  <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                  <span>Hoàn Tất Khảo Sát Sở Thích</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Đây Là Những Chậu Cây Hoàn Hảo Nhất Cho Bạn!
                </h1>
                <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
                  Dựa trên không gian bạn chọn ({answers.space === 'DESK' ? 'Bàn làm việc' : answers.space === 'LIVING_ROOM' ? 'Phòng khách' : 'Ban công'}), độ sáng ({answers.light}) và thời gian rảnh, hệ thống đã chọn lọc các chậu cây có tỷ lệ thích nghi tốt nhất.
                </p>

                <div className="pt-2 flex flex-wrap gap-3">
                  <button
                    onClick={handleResetSurvey}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold backdrop-blur-md transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Làm lại khảo sát</span>
                  </button>

                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#2D5A27] rounded-xl text-xs font-bold hover:bg-emerald-50 transition shadow"
                  >
                    <span>Xem tất cả danh mục cây</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* RECOMMENDED PLANTS COMPONENT */}
            <RecommendedPlants
              plants={results}
              title="Danh Sách Cây Cảnh Đề Xuất Cá Nhân Hóa"
              subtitle="Điểm số tương đồng được tính toán dựa trên thuật toán Content-Based Filtering"
              source="SURVEY_RESULT"
            />
          </div>
        ) : (
          /* 3. STEPPER WIZARD SCREEN */
          <div className="space-y-6">
            {/* STEPPER HEADER & PROGRESS BAR */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span className="flex items-center gap-1.5 text-[#2D5A27]">
                  <Compass className="w-4 h-4 text-[#2D5A27]" />
                  <span>Trắc Nghiệm Khảo Sát Cây Cảnh AI</span>
                </span>
                <span className="text-slate-700">
                  Câu hỏi {currentStep + 1} / {QUESTIONS.length}
                </span>
              </div>

              {/* PROGRESS BAR */}
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2D5A27] rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* QUESTION HEADER */}
              <div className="pt-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  {currentQuestion.title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {currentQuestion.subtitle}
                </p>
              </div>
            </div>

            {/* OPTIONS GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {currentQuestion.options.map((option) => {
                const isSelected = answers[currentQuestion.key] === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelectOption(option.value)}
                    className={`p-5 rounded-3xl border text-left transition duration-200 flex items-start gap-4 ${
                      isSelected
                        ? 'border-[#2D5A27] bg-emerald-50/70 shadow-sm ring-2 ring-[#2D5A27]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50 shadow-xs'
                    }`}
                  >
                    <div className="text-3xl p-2 rounded-2xl bg-white border border-slate-100 shadow-2xs flex-shrink-0">
                      {option.icon}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-bold ${isSelected ? 'text-[#2D5A27]' : 'text-slate-900'}`}>
                          {option.label}
                        </span>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-[#2D5A27] text-white flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-3" />
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {option.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* NAVIGATION BUTTONS */}
            <div className="flex justify-between items-center pt-4">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentStep === 0}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition ${
                  currentStep === 0
                    ? 'text-slate-300 cursor-not-allowed'
                    : 'text-slate-600 hover:bg-slate-100 bg-white border border-slate-200'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D5A27] text-white rounded-xl text-xs font-bold hover:bg-[#23461f] transition shadow-md"
              >
                <span>{currentStep === QUESTIONS.length - 1 ? 'Xem Kết Quả Gợi Ý AI' : 'Câu Tiếp Theo'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

