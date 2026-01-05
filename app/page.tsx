"use client"

import { useState } from "react"
import { Dashboard } from "@/components/dashboard"
import { RegisterUser } from "@/components/register-user"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { Dumbbell } from "lucide-react"

export default function GymAdminPortal() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUserAdded = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-15 w-15 items-center justify-center rounded-lg ">
              <img src="solidFitnessLogo.png" alt="Logo" />
            </div>
            <div>
              <h1 className="text-balance text-2xl font-bold text-foreground">Solid Fitness Hub Elite</h1>
              <p className="text-sm text-muted-foreground">Manage members and subscriptions</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <Card className="overflow-hidden">
          <Tabs defaultValue="dashboard" className="w-full">
            <TabsList className="w-full justify-start rounded-none border-b border-border bg-muted/50 p-0">
              <TabsTrigger
                value="dashboard"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent"
              >
                Dashboard
              </TabsTrigger>
              <TabsTrigger
                value="register"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:bg-transparent"
              >
                Register Member
              </TabsTrigger>
            </TabsList>
            <TabsContent value="dashboard" className="mt-0 p-6">
              <Dashboard key={refreshKey} />
            </TabsContent>
            <TabsContent value="register" className="mt-0 p-6">
              <RegisterUser onUserAdded={handleUserAdded} />
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  )
}
