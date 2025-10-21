"use client"

import { useState, useEffect, useTransition } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Search,
  User,
  Calendar,
  FileText,
  Heart,
  Activity,
  Thermometer,
  Phone,
  MapPin,
  Clock,
  Edit,
  Plus,
  X,
} from "lucide-react"
import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { PatientForm } from "@/components/patient-form"
import { useToast } from "@/hooks/use-toast"
import { getAllPatientsAction } from "@/lib/patient-actions"
import type { PatientData } from "@/lib/doctor-actions"
import { getStatusColor } from "@/lib/functions"
import { decactivatePatient } from "@/lib/patient-service"

export default function DoctorPatientsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null)
  const [editingPatient, setEditingPatient] = useState<PatientData | null>(null)
  const [patients, setPatients] = useState<PatientData[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [isPending, startTransition] = useTransition()
  const { toast } = useToast()

  useEffect(() => {
    loadPatients()
  }, [])

  const loadPatients = async () => {
    try {
      setLoading(true)
      startTransition(async () => {
        const result = await getAllPatientsAction(1, 100, searchTerm)
        if (result.success && result.data) {
          setPatients(result.data.patients)
        } else {
          toast({
            title: "Error",
            description: result.error || "Failed to load patients",
            variant: "destructive",
          })
        }
      })
    } catch (error) {
      console.error("Error loading patients:", error)
      toast({
        title: "Error",
        description: "Failed to load patients",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async () => {
    await loadPatients()
  }

  const handlePatientSuccess = async () => {
    setShowAddDialog(false)
    setShowEditDialog(false)
    setEditingPatient(null)
    await loadPatients()
  }

  return (
    <AuthGuard allowedRoles={["doctor", "admin"]} className="container mx-auto p-2 md:p-6 space-y-6">
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Управление пациентами</h1>
              <p className="text-gray-500">Управление и просмотр записей пациентов</p>
            </div>

            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700">
                  <Plus className="mr-2 h-4 w-4" />
                  Добавить пациента
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Добавить нового пациента</DialogTitle>
                  <DialogDescription>Введите информацию о пациенте, чтобы создать новую запись.</DialogDescription>
                </DialogHeader>
                <PatientForm onSuccess={handlePatientSuccess} onCancel={() => setShowAddDialog(false)} />
              </DialogContent>
            </Dialog>
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Поиск пациентов по имени, идентификатору, телефону или состоянию..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <Button onClick={handleSearch} variant="outline">
                  Поиск
                </Button>
              </div>
            </CardContent>
          </Card>

          {(loading || patients.length === 0) ? (
            <Card className="text-center py-12">
              <CardContent>
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Загрузка...</h3>
                <p className="text-gray-500">Please wait while we fetch the patient data.</p>
              </CardContent>
            </Card>
          ) : patients.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Нет данных</h3>
                <p className="text-gray-500">Попробуйте изменить критерии поиска или добавьте нового пациента.</p>
              </CardContent>
            </Card>
          ) :
            (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {patients.map((patient) => (
                  <Card key={patient.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="hidden md:block h-12 w-12">
                            <AvatarFallback className="bg-blue-100 text-blue-600">
                              {patient.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-lg">{patient.name}</CardTitle>
                            <p className="text-xs md:text-sm text-gray-600">ID: {patient.id}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(patient.status)}>{patient.status}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-500">Возраст:</span>
                          <span className="ml-1 font-medium">{patient.age} лет</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Пол:</span>
                          <span className="ml-1 font-medium">{patient.gender}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-gray-500 text-sm">Состояние здоровья:</span>
                        <p className="font-medium">{patient.condition || "N/A"}</p>
                      </div>

                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="h-3 w-3 mr-1" />
                        <span>
                          Последний визит: {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : "N/A"}
                        </span>
                      </div>

                      <div className="flex space-x-1 md:space-x-2 pt-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => setSelectedPatient(patient)}
                            >
                              <FileText className="h-3 w-3 mr-1" />
                              Просмотр
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="flex items-center space-x-2">
                                <Avatar className="h-8 w-8">
                                  <AvatarFallback className="bg-blue-100 text-blue-600">
                                    {patient.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </AvatarFallback>
                                </Avatar>
                                <span>{patient.name} - Медицинские записи</span>
                              </DialogTitle>
                              <DialogDescription>Полная история болезни и текущий статус</DialogDescription>
                            </DialogHeader>

                            <Tabs defaultValue="overview" className="w-full">
                              <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="overview">Обзор</TabsTrigger>
                                <TabsTrigger value="medications">Лечение</TabsTrigger>
                              </TabsList>

                              <TabsContent value="overview" className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <Card>
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm">Информация для пациентов</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                      <div className="flex items-center">
                                        <User className="h-4 w-4 mr-2 text-gray-500" />
                                        <span className="text-sm">
                                          {patient.age} лет, {patient.gender}
                                        </span>
                                      </div>
                                      <div className="flex items-center">
                                        <Phone className="h-4 w-4 mr-2 text-gray-500" />
                                        <span className="text-sm">{patient.phone || "N/A"}</span>
                                      </div>
                                      <div className="flex items-center">
                                        <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                                        <span className="text-sm">{patient.address || "N/A"}</span>
                                      </div>
                                    </CardContent>
                                  </Card>

                                  <Card>
                                    <CardHeader className="pb-2">
                                      <CardTitle className="text-sm">Текущий статус</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                      <div>
                                        <span className="text-sm text-gray-500">Состояние:</span>
                                        <p className="font-medium">{patient.condition || "N/A"}</p>
                                      </div>
                                      <div>
                                        <span className="text-sm text-gray-500">Статус:</span>
                                        <Badge className={`ml-2 ${getStatusColor(patient.status)}`}>{patient.status}</Badge>
                                      </div>
                                      <div className="flex items-center">
                                        <Clock className="h-4 w-4 mr-2 text-gray-500" />
                                        <span className="text-sm">
                                          Следующий:{" "}
                                          {patient.nextAppointment
                                            ? new Date(patient.nextAppointment).toLocaleDateString()
                                            : "N/A"}
                                        </span>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </div>

                                <Card>
                                  <CardHeader className="pb-2">
                                    <CardTitle className="text-sm">Аллергия</CardTitle>
                                  </CardHeader>
                                  <CardContent>
                                    <div className="flex flex-wrap gap-2">
                                      {patient.allergies.length > 0 ? (
                                        patient.allergies.map((allergy, index) => (
                                          <Badge
                                            key={index}
                                            variant="outline"
                                            className="bg-red-50 text-red-700 border-red-200"
                                          >
                                            {allergy}
                                          </Badge>
                                        ))
                                      ) : (
                                        <span className="text-gray-500">Нет аллергии</span>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              </TabsContent>

                              <TabsContent value="medications" className="space-y-4">
                                <Card>
                                  <CardHeader>
                                    <CardTitle className="text-sm">Текущие лекарства</CardTitle>
                                  </CardHeader>
                                  <CardContent>
                                    <div className="space-y-2">
                                      {(patient.medications || []).map(
                                        (
                                          medication: {
                                            id: string
                                            name: string
                                            dosage: string
                                            frequency: string
                                            duration: string
                                            instructions?: string | null
                                            drugInfo: {
                                              id: string
                                              currentStock: number
                                              minStock: number
                                              status: string
                                              category?: string | null
                                              batchNumber?: string | null
                                              expiryDate?: Date | null
                                              location: string
                                            }
                                            prescriptionDate: Date
                                          },
                                          index: number,
                                        ) => (
                                          <div
                                            key={medication.id || index}
                                            className="flex items-center justify-between p-3 bg-gray-50 rounded border"
                                          >
                                            <div className="flex-1">
                                              <div className="flex items-center justify-between">
                                                <span className="font-medium text-gray-900">{medication.name}</span>
                                                <div className="flex gap-2">
                                                  <Badge variant="outline">Активен</Badge>
                                                  {medication.drugInfo && (
                                                    <Badge
                                                      variant={
                                                        medication.drugInfo.currentStock <= medication.drugInfo.minStock
                                                          ? "destructive"
                                                          : "secondary"
                                                      }
                                                    >
                                                      Остаток: {medication.drugInfo.currentStock}
                                                    </Badge>
                                                  )}
                                                </div>
                                              </div>
                                              <div className="mt-1 text-sm text-gray-600">
                                                <span className="mr-4">Доза мг.: {medication.dosage}</span>
                                                <span className="mr-4">Частота: {medication.frequency}</span>
                                                <span>Продолжительность: {medication.duration}</span>
                                              </div>
                                              {medication.drugInfo && (
                                                <div className="mt-1 text-xs text-gray-500">
                                                  <span className="mr-4">
                                                    Категория: {medication.drugInfo.category || "N/A"}
                                                  </span>
                                                  <span className="mr-4">Локация: {medication.drugInfo.location}</span>
                                                  {medication.drugInfo.expiryDate && (
                                                    <span>
                                                      Срок годности:{" "}
                                                      {new Date(medication.drugInfo.expiryDate).toLocaleDateString()}
                                                    </span>
                                                  )}
                                                </div>
                                              )}
                                              {medication.instructions && (
                                                <p className="mt-1 text-sm text-gray-500 italic">
                                                  {medication.instructions}
                                                </p>
                                              )}
                                              {medication.prescriptionDate && (
                                                <p className="mt-1 text-xs text-gray-400">
                                                  Прописано: {new Date(medication.prescriptionDate).toLocaleDateString()}
                                                </p>
                                              )}
                                            </div>
                                          </div>
                                        ),
                                      )}
                                      {(!patient.medications || patient.medications.length === 0) && (
                                        <div className="text-center py-4 text-gray-500">Нет текущих лекарств</div>
                                      )}
                                    </div>
                                  </CardContent>
                                </Card>
                              </TabsContent>
                            </Tabs>
                          </DialogContent>
                        </Dialog>

                        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingPatient(patient)
                                setShowEditDialog(true)
                              }}
                            >
                              <Edit className="h-3 w-3 mr-1" />
                              Изменить
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Изменить пациента</DialogTitle>
                              <DialogDescription>Обновить информацию о пациенте.</DialogDescription>
                            </DialogHeader>
                            {editingPatient && (
                              <PatientForm
                                patient={editingPatient}
                                onSuccess={handlePatientSuccess}
                                onCancel={() => {
                                  setShowEditDialog(false)
                                  setEditingPatient(null)
                                }}
                              />
                            )}
                          </DialogContent>
                        </Dialog>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                              <X className="h-3 w-3 mr-1" />
                              Удалить
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Вы уверены?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Это приведет к деактивации записи пациента для {patient.name}. Это действие можно отменить,
                                отредактировав статус пациента.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Отменить</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => decactivatePatient(patient.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Деактивировать
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          }
        </main>
      </div>
    </AuthGuard>
  )
}