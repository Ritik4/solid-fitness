"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { CheckCircle2, Upload, AlertCircle } from "lucide-react"
import memberService from "@/lib/member-service"
import { doc, setDoc } from "firebase/firestore"; 
import { db } from "@/lib/firebase-config"
    import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage"


interface RegisterUserProps {
  onUserAdded: () => void
}

export function RegisterUser({ onUserAdded }: RegisterUserProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    photoURL: "" as string | File,
    aadharPhotoURL: "" as string | File,
    membershipPlan: "",
    membershipStartDate: "",
    isPaid: "true",
  })
  const [photoPreview, setPhotoPreview] = useState("")
  const [aadharPreview, setAadharPreview] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)




 const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("upload_preset", "gym_members") // Cloudinary preset

  const res = await fetch(
    "https://api.cloudinary.com/v1_1/dzzkoa0xf/image/upload",
    {
      method: "POST",
      body: formData,
    }
  )

  if (!res.ok) {
    throw new Error("Failed to upload image")
  }

  const data = await res.json()
  return data.secure_url
}

const handlePhotoUpload = (
  e: React.ChangeEvent<HTMLInputElement>,
  type: "photoURL" | "aadharPhotoURL"
) => {
  const file = e.target.files?.[0]
  if (!file) return

  setFormData((prev) => ({
    ...prev,
    [type]: file,
  }))

  const previewURL = URL.createObjectURL(file)

  if (type === "photoURL") {
    setPhotoPreview(previewURL)
  } else {
    setAadharPreview(previewURL)
  }
}




  const calculateEndDate = (startDate: string, membershipPlan: string) => {
    if (!startDate || !membershipPlan) return ""

    const start = new Date(startDate)
    let months = 0

    switch (membershipPlan) {
      case "Monthly":
        months = 1
        break
      case "Quarterly":
        months = 3
        break
      case "Half-Yearly":
        months = 6
        break
      case "Yearly":
        months = 12
        break
      default:
        return ""
    }

    start.setMonth(start.getMonth() + months)
    return start.toISOString().split("T")[0]
  }

  const handleStartDateChange = (date: string) => {
    setFormData((prev) => ({
      ...prev,
      membershipStartDate: date,
    }))
  }


const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

  setError("")
  setLoading(true)

  try {
    // ---------- validation ----------
    if (!(formData.photoURL instanceof File)) {
      throw new Error("Member photo is required")
    }

    if (!(formData.aadharPhotoURL instanceof File)) {
      throw new Error("Aadhar photo is required")
    }

    // ---------- upload to Cloudinary ----------
    const [photoURL, aadharPhotoURL] = await Promise.all([
      uploadToCloudinary(formData.photoURL),
      uploadToCloudinary(formData.aadharPhotoURL),
    ])

    // ---------- save to Firestore ----------
    await memberService.createMember({
      fullName: formData.fullName,
      phoneNumber: formData.phoneNumber,
      email: formData.email,
      photoURL,              // ✅ Cloudinary URL
      aadharPhotoURL,        // ✅ Cloudinary URL
      membershipPlan: formData.membershipPlan as
        | "Monthly"
        | "Quarterly"
        | "Half-Yearly"
        | "Yearly",
      membershipStartDate: formData.membershipStartDate,
      isPaid: formData.isPaid === "true",
    })

    // ---------- success ----------
    setSuccess(true)
    setFormData({
      fullName: "",
      email: "",
      phoneNumber: "",
      photoURL: "",
      aadharPhotoURL: "",
      membershipPlan: "",
      membershipStartDate: "",
      isPaid: "true",
    })
    setPhotoPreview("")
    setAadharPreview("")

    setTimeout(() => {
      setSuccess(false)
      onUserAdded()
    }, 2000)
  } catch (err) {
    setError(err instanceof Error ? err.message : "Failed to register member")
  } finally {
    setLoading(false)
  }
}


  return (
    <div className="mx-auto max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">Register New Member</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {success && (
              <Alert className="border-accent bg-accent/10">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                <AlertDescription className="text-foreground">Member registered successfully!</AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert className="border-destructive bg-destructive/10">
                <AlertCircle className="h-4 w-4 text-destructive" />
                <AlertDescription className="text-destructive">{error}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-foreground">
                  Full Name *
                </Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground">
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phoneNumber" className="text-foreground">
                  Phone Number *
                </Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="membershipPlan" className="text-foreground">
                  Subscription Plan *
                </Label>
                <Select
                  value={formData.membershipPlan}
                  onValueChange={(type) => setFormData({ ...formData, membershipPlan: type })}
                  required
                >
                  <SelectTrigger id="membershipPlan" className="bg-background">
                    <SelectValue placeholder="Select plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monthly">Monthly (1 month)</SelectItem>
                    <SelectItem value="Quarterly">Quarterly (3 months)</SelectItem>
                    <SelectItem value="Half-Yearly">Half-Yearly (6 months)</SelectItem>
                    <SelectItem value="Yearly">Yearly (12 months)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="membershipStartDate" className="text-foreground">
                  Start Date *
                </Label>
                <Input
                  id="membershipStartDate"
                  type="date"
                  value={formData.membershipStartDate}
                  onChange={(e) => handleStartDateChange(e.target.value)}
                  required
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endDate" className="text-foreground">
                  End Date
                </Label>
                <Input
                  id="endDate"
                  type="date"
                  value={calculateEndDate(formData.membershipStartDate, formData.membershipPlan)}
                  readOnly
                  className="bg-muted"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="isPaid" className="text-foreground">
                  Payment Status *
                </Label>
                <Select value={formData.isPaid} onValueChange={(value) => setFormData({ ...formData, isPaid: value })}>
                  <SelectTrigger id="isPaid" className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Paid</SelectItem>
                    <SelectItem value="false">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <Label htmlFor="photoURL" className="text-foreground">
                  Member Photo *
                </Label>
                  
                  <label htmlFor="photoURL" className="cursor-pointer flex-1">
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted hover:bg-muted/80">
                      {photoPreview ? (
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={photoPreview || "/placeholder.svg"} alt="Member" />
                      <AvatarFallback className="bg-accent text-accent-foreground">
                        {formData.fullName.charAt(0) || "M"}
                      </AvatarFallback>
                    </Avatar>
                  ) : (
                      <div className="text-center">
                        <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
                        <span className="mt-1 block text-xs text-muted-foreground">Upload Photo</span>
                      </div>
                  )}
                    </div>
                    <Input
                      id="photoURL"
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(e, "photoURL")}
                      required
                      className="hidden"
                    />
                  </label>
              </div>

              <div className="space-y-3">
                <Label htmlFor="aadharPhotoURL" className="text-foreground">
                  Aadhar Card Photo *
                </Label>
                <label htmlFor="aadharPhotoURL" className="block cursor-pointer">
                  <div className="flex h-20 w-full items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted hover:bg-muted/80">
                    {aadharPreview ? (
                      <img
                        src={aadharPreview || "/placeholder.svg"}
                        alt="Aadhar"
                        className="h-full w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
                        <span className="mt-1 block text-xs text-muted-foreground">Upload Aadhar</span>
                      </div>
                    )}
                  </div>
                  <Input
                    id="aadharPhotoURL"
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(e, "aadharPhotoURL")}
                    required
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              disabled={loading}
            >
              {loading ? "Registering..." : "Register Member"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
