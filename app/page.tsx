"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Search,
  User,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Pill,
  Activity,
  AlertCircle,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { getPatientByIdAction } from "@/lib/patient-actions"
import { getStatusColor } from "@/lib/functions"
import type { PatientData } from "@/lib/doctor-service"
import Link from "next/link"
import Image from "next/image"

// --- Слайдер ---
import { Swiper, SwiperSlide } from "swiper/react"
import { Autoplay, Pagination } from "swiper/modules"
import "swiper/css"
import "swiper/css/pagination"
// ------------------------------

export default function HomePage() {
  const [patientId, setPatientId] = useState("")
  const [patient, setPatient] = useState<PatientData | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchAttempted, setSearchAttempted] = useState(false)
  const { toast } = useToast()

  const handlePatientSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!patientId.trim()) {
      toast({
        title: "Ошибка",
        description: "Введите ID пациента",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    setSearchAttempted(true)
    try {
      const result = await getPatientByIdAction(patientId.trim())
      if (result.success && result.data) {
        setPatient(result.data)
        toast({ title: "Пациент найден", description: `Добро пожаловать, ${result.data.name}` })
      } else {
        setPatient(null)
        toast({
          title: "Не найдено",
          description: "Проверьте ID и попробуйте снова",
          variant: "destructive",
        })
      }
    } catch {
      setPatient(null)
      toast({
        title: "Ошибка",
        description: "Ошибка при поиске пациента",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-[#e0f2fe] via-white to-[#d1fae5]"
      style={{
        backgroundImage:
          "url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1440 320%22><path fill=%22%23bbf7d0%22 fill-opacity=%220.35%22 d=%22M0,160L80,149.3C160,139,320,117,480,112C640,107,800,117,960,133.3C1120,149,1280,171,1360,181.3L1440,192L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z%22></path></svg>')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      }}
    >
      {/* --- Хедер --- */}
      <header className="bg-white/90 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Link href="/" className="flex items-center space-x-3">
                <div>
                  <Image src="/logo.jpg" alt="Logo" width={56} height={56}/>
                </div>
                <p className="text-md md:text-xl font-bold">
                  АИС КЖБ
                </p>
              </Link>
            </div>
            <Link
              href="/login"
              className="bg-blue-600 text-sm text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Вход в систему
            </Link>
          </div>
        </div>
      </header>

      {/* --- Основной контент --- */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-12">
{/* --- Приветствие --- */}
<section className="relative overflow-hidden text-center mb-16 bg-gradient-to-br from-blue-100 via-white to-teal-50 rounded-3xl p-12 shadow-xl border border-blue-100">
  {/* Полупрозрачный декоративный фон */}
  <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1440 320%22><path fill=%22%2300bfa6%22 fill-opacity=%220.3%22 d=%22M0,256L60,224C120,192,240,128,360,112C480,96,600,128,720,165.3C840,203,960,245,1080,229.3C1200,213,1320,139,1380,101.3L1440,64L1440,0L1380,0C1320,0,1200,0,1080,0C960,0,840,0,720,0C600,0,480,0,360,0C240,0,120,0,60,0L0,0Z%22></path></svg>')] bg-no-repeat bg-cover" />

  <div className="relative z-10">
    <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 leading-tight">
      Портал пациентов{" "}
      <span className="text-blue-700">Кокшетауской железнодорожной больницы</span>
    </h2>
    <p className="text-lg md:text-xl text-gray-700 max-w-2xl mx-auto mb-8">
      Быстрый доступ к вашим медицинским данным, записям и истории лечения — теперь онлайн, удобно и безопасно.
    </p>

    {/* Кнопка перехода */}
    <Link href="/login">
      <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg rounded-lg shadow-md transition-transform hover:scale-105">
        Перейти в личный кабинет
      </Button>
    </Link>
  </div>
</section>


        {/* --- Слайдер фото клиники --- */}
        <section className="mb-16">
          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 3000 }}
            pagination={{ clickable: true }}
            spaceBetween={20}
            slidesPerView={3}
            breakpoints={{
              320: { slidesPerView: 1 },
              640: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
          >
            {["1.png", "2.png", "3.png", "4.png", "5.png", "6.png"].map((img, i) => (
              <SwiperSlide key={i}>
                <Card className="overflow-hidden rounded-2xl shadow-md">
                  <CardContent className="p-0">
                    <Image
                      src={`/clinic/${img}`}
                      alt={`Clinic photo ${i + 1}`}
                      width={600}
                      height={400}
                      className="w-full h-64 object-cover"
                    />
                  </CardContent>
                </Card>
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        {/* --- Направления --- */}
        <section className="mb-16 text-center">
          <h3 className="text-2xl font-bold mb-8 text-gray-800">Наши направления</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Терапия", icon: "💊", desc: "Профессиональная помощь при любых заболеваниях" },
              { title: "Кардиология", icon: "❤️", desc: "Диагностика и лечение сердечно-сосудистых болезней" },
              { title: "Лаборатория", icon: "🧪", desc: "Современные анализы и точные результаты" },
            ].map((item, i) => (
              <div key={i} className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-md">
                <div className="text-4xl mb-3">{item.icon}</div>
                <h4 className="text-lg font-semibold mb-2">{item.title}</h4>
                <p className="text-gray-600 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

{/* --- Поиск пациента --- */}
<section className="relative overflow-hidden mb-20 text-center rounded-3xl p-12 shadow-xl bg-gradient-to-br from-blue-100 via-white to-teal-50 border border-blue-100">
  {/* SVG-волна */}
  <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1440 320%22><path fill=%22%2300bfa6%22 fill-opacity=%220.3%22 d=%22M0,160L60,170.7C120,181,240,203,360,186.7C480,171,600,117,720,101.3C840,85,960,107,1080,144C1200,181,1320,235,1380,261.3L1440,288L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z%22></path></svg>')] bg-no-repeat bg-cover" />

  <div className="relative z-10 max-w-2xl mx-auto bg-white/80 backdrop-blur-sm rounded-2xl p-10 shadow-md">
    <CardHeader className="text-center mb-6">
      <CardTitle className="flex items-center justify-center space-x-2">
        <Search className="h-6 w-6 text-blue-600" />
        <span className="text-2xl font-semibold text-gray-900">Доступ к порталу пациента</span>
      </CardTitle>
      <CardDescription className="text-base text-gray-700 mt-2">
        Введите ID пациента, чтобы получить доступ к своим медицинским данным.
      </CardDescription>
    </CardHeader>

    <CardContent>
      <form onSubmit={handlePatientSearch} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="patientId" className="text-gray-800 font-medium">
            ID Пациента
          </Label>
          <div className="flex space-x-2">
            <Input
              id="patientId"
              placeholder="Например: pat_001"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-200"
            />
            <Button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6"
            >
              {loading ? "Поиск..." : "Поиск"}
            </Button>
          </div>
        </div>
      </form>
    </CardContent>

  </div>
</section>


{/* --- Контакты --- */}
<section className="relative overflow-hidden mt-20 text-center rounded-3xl p-12 shadow-xl bg-gradient-to-br from-blue-100 via-white to-teal-50 border border-blue-100">
  {/* SVG-волна на фоне */}
  <div className="absolute inset-0 opacity-20 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1440 320%22><path fill=%22%2300bfa6%22 fill-opacity=%220.3%22 d=%22M0,64L60,80C120,96,240,128,360,154.7C480,181,600,203,720,208C840,213,960,203,1080,197.3C1200,192,1320,192,1380,192L1440,192L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z%22></path></svg>')] bg-no-repeat bg-cover" />

  {/* Контент */}
  <div className="relative z-10">
    <h3 className="text-3xl font-extrabold text-gray-900 mb-4">
      Свяжитесь с нами
    </h3>

    <p className="text-gray-700 text-lg leading-relaxed max-w-3xl mx-auto mb-8">
      📍 г. Кокшетау, ул. Абая Кунанбаева, 161а<br />
      ☎️ <span className="font-semibold">+7 (7162) 76‒11‒11</span> — приёмная<br />
      ☎️ <span className="font-semibold">+7 (7162) 29‒47‒70</span> — регистратура<br />
      📧 <a href="mailto:kzhb.kokshetau@yandex.kz" className="text-blue-700 underline hover:text-blue-800">
        kzhb.kokshetau@yandex.kz
      </a>
    </p>

    <Link href="/login">
      <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg rounded-lg shadow-md transition-transform hover:scale-105">
        Записаться на приём
      </Button>
    </Link>
  </div>
</section>

      </main>
    </div>
  )
}
