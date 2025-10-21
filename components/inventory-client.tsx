"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pill, Search, ShoppingCart, Plus, Edit } from "lucide-react"
import { addDrugToInventoryAction, updateDrugInventoryAction } from "@/lib/pharmacist-actions"
import { useToast } from "@/hooks/use-toast"
import { DrugInventoryItem, InventoryClientProps } from "@/lib/helpers"
import { getStatusColor } from "@/lib/functions"

export default function InventoryClient({ inventory }: InventoryClientProps) {
    const [searchTerm, setSearchTerm] = useState("")
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [currentDrug, setCurrentDrug] = useState<DrugInventoryItem | null>(null)
    const { toast } = useToast()
    
    const [newDrug, setNewDrug] = useState({
        drugName: "",
        currentStock: 0,
        minStock: 0,
        category: "General",
        location: "Main Pharmacy",
        batchNumber: "",
        expiryDate: "",
    })
    
    const [editDrug, setEditDrug] = useState<DrugInventoryItem | null>(null)

    const filteredInventory = inventory.filter(
        (item) =>
            item.drugName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    const handleAddDrug = async () => {
        try {
            const result = await addDrugToInventoryAction({
                ...newDrug,
                expiryDate: newDrug.expiryDate ? new Date(newDrug.expiryDate) : undefined,
            })

            if (result.success) {
                toast({
                    title: "Drug added successfully",
                    description: `${newDrug.drugName} has been added to inventory.`,
                })
                setIsAddDialogOpen(false)
                setNewDrug({
                    drugName: "",
                    currentStock: 0,
                    minStock: 0,
                    category: "General",
                    location: "Main Pharmacy",
                    batchNumber: "",
                    expiryDate: "",
                })
            } else {
                toast({
                    title: "Error adding drug",
                    description: result.error || "An error occurred while adding the drug.",
                    variant: "destructive",
                })
            }
        } catch (error) {
            toast({
                title: "Error adding drug",
                description: "An unexpected error occurred.",
                variant: "destructive",
            })
        }
    }

    const handleEditDrug = async () => {
        if (!editDrug) return

        try {
            const result = await updateDrugInventoryAction(editDrug.id, {
                ...editDrug,
                expiryDate: editDrug.expiryDate ? new Date(editDrug.expiryDate) : undefined,
            })

            if (result.success) {
                toast({
                    title: "Drug updated successfully",
                    description: `${editDrug.drugName} has been updated.`,
                })
                setIsEditDialogOpen(false)
                setEditDrug(null)
            } else {
                toast({
                    title: "Error updating drug",
                    description: result.error || "An error occurred while updating the drug.",
                    variant: "destructive",
                })
            }
        } catch (error) {
            toast({
                title: "Error updating drug",
                description: "An unexpected error occurred.",
                variant: "destructive",
            })
        }
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center space-x-2">
                            <Pill className="h-5 w-5 text-blue-600" />
                            <span>Инвентарь препаратов</span>
                        </CardTitle>
                        <Button onClick={() => setIsAddDialogOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Добавить новый препарат
                        </Button>
                    </div>
                    <CardDescription>Текущие запасы во всех подразделениях</CardDescription>
                    <div className="relative mt-2">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Поиск по имени или категории..."
                            className="pl-10"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {filteredInventory.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">Препаратов, соответствующих вашим критериям поиска, не найдено.</div>
                        ) : (
                            filteredInventory.map((drug) => (
                                <div key={drug.id} className="p-4 border rounded-lg bg-white">
                                    <div className="flex items-center justify-between mb-2">
                                        <div>
                                            <h3 className="font-medium">{drug.drugName}</h3>
                                            <p className="text-sm text-gray-600">{drug.category}</p>
                                        </div>
                                        <Badge className={getStatusColor(drug.status)}>{drug.status}</Badge>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span>Текущий запас: {drug.currentStock} шт</span>
                                            <span>Минимальный требуемый: {drug.minStock} шт</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                                            <div
                                                className={`h-2.5 rounded-full ${drug.status === "critical"
                                                        ? "bg-red-600"
                                                        : drug.status === "low"
                                                            ? "bg-yellow-500"
                                                            : "bg-green-500"
                                                    }`}
                                                style={{
                                                    width: `${Math.min((drug.currentStock / (drug.minStock * 2)) * 100, 100)}%`,
                                                }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-xs text-gray-500">
                                            <span>Локация: {drug.location || "Main Pharmacy"}</span>
                                            <span>Обновлено: {new Date(drug.updatedAt).toLocaleDateString()}</span>
                                        </div>
                                        {drug.expiryDate && (
                                            <div className="text-xs text-gray-500">
                                                Срок годности: {new Date(drug.expiryDate).toLocaleDateString()}
                                            </div>
                                        )}
                                    </div>
                                    <div className="mt-3 flex space-x-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setCurrentDrug(drug)
                                                setEditDrug(drug)
                                                setIsEditDialogOpen(true)
                                            }}
                                        >
                                            <Edit className="h-3 w-3 mr-1" />
                                            Редактировать
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>

            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                <DialogContent className="md:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Добавить новый препарат</DialogTitle>
                        <DialogDescription>Введите данные о новом препарате для добавления в инвентарь.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-1 gap-2">
                            <Label htmlFor="drugName">Имя препарата</Label>
                            <Input
                                id="drugName"
                                value={newDrug.drugName}
                                onChange={(e) => setNewDrug({ ...newDrug, drugName: e.target.value })}
                                placeholder="Введите имя"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="currentStock">Текущий запас</Label>
                                <Input
                                    id="currentStock"
                                    type="number"
                                    value={newDrug.currentStock}
                                    onChange={(e) => setNewDrug({ ...newDrug, currentStock: Number.parseInt(e.target.value) })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="minStock">Минимум запас</Label>
                                <Input
                                    id="minStock"
                                    type="number"
                                    value={newDrug.minStock}
                                    onChange={(e) => setNewDrug({ ...newDrug, minStock: Number.parseInt(e.target.value) })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="category">Категория</Label>
                                <Select value={newDrug.category} onValueChange={(value) => setNewDrug({ ...newDrug, category: value })}>
                                    <SelectTrigger id="category">
                                        <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="General">Общий</SelectItem>
                                        <SelectItem value="Antibiotics">Антибиотики</SelectItem>
                                        <SelectItem value="Analgesics">Анальгетики</SelectItem>
                                        <SelectItem value="Cardiac">Сердечный</SelectItem>
                                        <SelectItem value="Respiratory">Респираторный</SelectItem>
                                        <SelectItem value="Gastrointestinal">Желудочно-кишечный</SelectItem>
                                        <SelectItem value="Neurological">Неврологический</SelectItem>
                                        <SelectItem value="Psychiatric">Психиатрический</SelectItem>
                                        <SelectItem value="Endocrine">Эндокринный</SelectItem>
                                        <SelectItem value="Other">Другие</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="location">Локация</Label>
                                <Input
                                    id="location"
                                    value={newDrug.location}
                                    onChange={(e) => setNewDrug({ ...newDrug, location: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="batchNumber">Номер партии</Label>
                                <Input
                                    id="batchNumber"
                                    value={newDrug.batchNumber}
                                    onChange={(e) => setNewDrug({ ...newDrug, batchNumber: e.target.value })}
                                />
                            </div>
                            <div>
                                <Label htmlFor="expiryDate">Срок годности</Label>
                                <Input
                                    id="expiryDate"
                                    type="date"
                                    value={newDrug.expiryDate}
                                    onChange={(e) => setNewDrug({ ...newDrug, expiryDate: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                            Отменить
                        </Button>
                        <Button onClick={handleAddDrug}>Добавить препарат</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="md:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Изменить</DialogTitle>
                        <DialogDescription>Обновить детали {editDrug?.drugName}.</DialogDescription>
                    </DialogHeader>
                    {editDrug && (
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-1 gap-2">
                                <Label htmlFor="editDrugName">Имя препарата</Label>
                                <Input
                                    id="editDrugName"
                                    value={editDrug.drugName}
                                    onChange={(e) => setEditDrug({ ...editDrug, drugName: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="editCurrentStock">Текущий запас</Label>
                                    <Input
                                        id="editCurrentStock"
                                        type="number"
                                        value={editDrug.currentStock}
                                        onChange={(e) => setEditDrug({ ...editDrug, currentStock: Number.parseInt(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="editMinStock">Минимум остаток</Label>
                                    <Input
                                        id="editMinStock"
                                        type="number"
                                        value={editDrug.minStock}
                                        onChange={(e) => setEditDrug({ ...editDrug, minStock: Number.parseInt(e.target.value) })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="editCategory">Категория</Label>
                                    <Select
                                        value={editDrug.category}
                                        onValueChange={(value) => setEditDrug({ ...editDrug, category: value })}
                                    >
                                        <SelectTrigger id="editCategory">
                                            <SelectValue placeholder="Выберите категорию" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Общий">Общий</SelectItem>
                                            <SelectItem value="Антибиотики">Антибиотики</SelectItem>
                                            <SelectItem value="Анальгетики">Анальгетики</SelectItem>
                                            <SelectItem value="Сердечный">Сердечный</SelectItem>
                                            <SelectItem value="Респираторный">Респираторный</SelectItem>
                                            <SelectItem value="Желудочно-кишечный">Желудочно-кишечный</SelectItem>
                                            <SelectItem value="Неврологический">Неврологический</SelectItem>
                                            <SelectItem value="Психиатрический">Психиатрический</SelectItem>
                                            <SelectItem value="Эндокринный">Эндокринный</SelectItem>
                                            <SelectItem value="Другие">Другие</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="editLocation">Локация</Label>
                                    <Input
                                        id="editLocation"
                                        value={editDrug.location || ""}
                                        onChange={(e) => setEditDrug({ ...editDrug, location: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="editBatchNumber">Номер партии</Label>
                                    <Input
                                        id="editBatchNumber"
                                        value={editDrug.batchNumber || ""}
                                        onChange={(e) => setEditDrug({ ...editDrug, batchNumber: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="editExpiryDate">Срок годности</Label>
                                    <Input
                                        id="editExpiryDate"
                                        type="date"
                                        value={editDrug.expiryDate ? new Date(editDrug.expiryDate).toISOString().split("T")[0] : ""}
                                        onChange={(e) =>
                                            setEditDrug({ ...editDrug, expiryDate: e.target.value ? e.target.value : undefined })
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            Отменить
                        </Button>
                        <Button onClick={handleEditDrug}>Обновить</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}