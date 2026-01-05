"use client"

import { useState, useEffect, useMemo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Users, TrendingUp, Trash2, RotateCcw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import memberService, { type Member } from "@/lib/member-service"

export function Dashboard() {
  const [members, setMembers] = useState<Member[]>([])
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [renewalMember, setRenewalMember] = useState<Member | null>(null)
  const [renewalPlan, setRenewalPlan] = useState("")
  const [renewalPaid, setRenewalPaid] = useState("true")

  useEffect(() => {
    const unsubscribe = memberService.onMembersChange((updatedMembers) => {
      setMembers(updatedMembers)
    })

    return unsubscribe
  }, [])

  const sortedMembers = useMemo(() => {
    return [...members].sort((a, b) => {
      const daysA = getDaysUntilExpiry(a.membershipEndDate)
      const daysB = getDaysUntilExpiry(b.membershipEndDate)
      return daysA - daysB
    })
  }, [members])

  const filteredMembers = useMemo(() => {
    if (!searchTerm) return sortedMembers
    return sortedMembers.filter(
      (m) => m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || m.phoneNumber.includes(searchTerm),
    )
  }, [sortedMembers, searchTerm])

  const stats = useMemo(() => {
    const total = members.length
    const expiringSoon = members.filter((m) => getDaysUntilExpiry(m.membershipEndDate) <= 7).length
    const active = members.filter((m) => getDaysUntilExpiry(m.membershipEndDate) > 0).length
    return { total, expiringSoon, active }
  }, [members])

  function getDaysUntilExpiry(timestamp: any): number {
    const today = new Date()
    const end = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    const diffTime = end.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  function getSubscriptionStatus(timestamp: any): {
    label: string
    variant: "default" | "secondary" | "destructive" | "outline"
    priority: boolean
  } {
    const days = getDaysUntilExpiry(timestamp)
    if (days < 0) {
      return { label: "Expired", variant: "destructive", priority: true }
    }
    if (days <= 3) {
      return { label: `${days}d left`, variant: "destructive", priority: true }
    }
    if (days <= 7) {
      return { label: `${days}d left`, variant: "secondary", priority: true }
    }
    if (days <= 14) {
      return { label: `${days}d left`, variant: "outline", priority: false }
    }
    return { label: "Active", variant: "default", priority: false }
  }

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this member?")) {
      setLoading(true)
      try {
        await memberService.deleteMember(id)
      } catch (error) {
        console.error("Error deleting member:", error)
      } finally {
        setLoading(false)
      }
    }
  }

  const handleRenew = async () => {
    if (!renewalMember || !renewalPlan) return

    setLoading(true)
    try {
      await memberService.renewMembership(renewalMember.id, renewalPlan, renewalPaid === "true")
      setRenewalMember(null)
      setRenewalPlan("")
      setRenewalPaid("true")
    } catch (error) {
      console.error("Error renewing membership:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Members</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.active}</div>
          </CardContent>
        </Card>
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Expiring Soon</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{stats.expiringSoon}</div>
            <p className="text-xs text-muted-foreground">Within 7 days</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold text-foreground">Member List</h3>
          <Input
            placeholder="Search by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="sm:max-w-xs bg-background"
          />
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Photo</TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Email</TableHead>
                <TableHead className="hidden md:table-cell">Phone</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="hidden lg:table-cell">End Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                    {searchTerm ? "No members found" : "No members registered yet. Add your first member!"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredMembers.map((member) => {
                  const status = getSubscriptionStatus(member.membershipEndDate)
                  return (
                    <TableRow key={member.id} className={status.priority ? "bg-destructive/5" : ""}>
                      <TableCell>
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={member.photoURL || "/placeholder.svg"} alt={member.fullName} />
                          <AvatarFallback className="bg-accent text-accent-foreground">
                            {member.fullName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>
                      <TableCell className="font-medium text-foreground">{member.fullName}</TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground">{member.email}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">{member.phoneNumber}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-normal">
                          {member.membershipPlan}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden lg:table-cell text-muted-foreground">
                        {member.membershipEndDate.toDate
                          ? member.membershipEndDate.toDate().toLocaleDateString()
                          : new Date(member.membershipEndDate as any).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={member.isPaid ? "default" : "destructive"}>
                          {member.isPaid ? "Paid" : "Unpaid"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setSelectedMember(member)}>
                            View
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setRenewalMember(member)}>
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(member.id)}
                            disabled={loading}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Member Details Dialog */}
      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)} >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-4">
          <DialogHeader>
            <DialogTitle className="text-foreground">Member Details</DialogTitle>
          </DialogHeader>
          {selectedMember && (
            <div className="space-y-3">
              <div className="flex items-start gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={selectedMember.photoURL || "/placeholder.svg"} alt={selectedMember.fullName} />
                  <AvatarFallback className="bg-accent text-accent-foreground text-2xl">
                    {selectedMember.fullName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <h3 className="text-xl font-semibold text-foreground">{selectedMember.fullName}</h3>
                  <p className="text-sm text-muted-foreground">{selectedMember.email}</p>
                  <p className="text-sm text-muted-foreground">{selectedMember.phoneNumber}</p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <Card>
                  <CardHeader className="pb-1 pt-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Subscription Plan</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-1">
                    <p className="text-lg font-semibold text-foreground">{selectedMember.membershipPlan}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Payment Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant={selectedMember.isPaid ? "default" : "destructive"} className="text-sm">
                      {selectedMember.isPaid ? "Paid" : "Unpaid"}
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">Start Date</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg font-semibold text-foreground">
                      {selectedMember.membershipStartDate.toDate
                        ? selectedMember.membershipStartDate.toDate().toLocaleDateString()
                        : new Date(selectedMember.membershipStartDate as any).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-muted-foreground">End Date</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-lg font-semibold text-foreground">
                      {selectedMember.membershipEndDate.toDate
                        ? selectedMember.membershipEndDate.toDate().toLocaleDateString()
                        : new Date(selectedMember.membershipEndDate as any).toLocaleDateString()}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-medium text-muted-foreground">Aadhar Card Photo</h4>
                <div className="overflow-hidden rounded-lg border border-border bg-muted">
                  <img
                    src={selectedMember.aadharPhotoURL || "/placeholder.svg"}
                    alt="Aadhar Card"
                    className="h-auto w-full object-contain"
                  />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Renewal Dialog */}
      <Dialog open={!!renewalMember} onOpenChange={() => setRenewalMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-foreground">Renew Membership</DialogTitle>
          </DialogHeader>
          {renewalMember && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Renewing membership for <span className="font-semibold text-foreground">{renewalMember.fullName}</span>
              </p>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Select New Plan</label>
                <Select value={renewalPlan} onValueChange={setRenewalPlan}>
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Choose plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Monthly">Monthly</SelectItem>
                    <SelectItem value="Quarterly">Quarterly</SelectItem>
                    <SelectItem value="Half-Yearly">Half-Yearly</SelectItem>
                    <SelectItem value="Yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Payment Status</label>
                <Select value={renewalPaid} onValueChange={setRenewalPaid}>
                  <SelectTrigger className="bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="true">Paid</SelectItem>
                    <SelectItem value="false">Unpaid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setRenewalMember(null)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleRenew}
                  disabled={!renewalPlan || loading}
                  className="bg-accent text-accent-foreground hover:bg-accent/90"
                >
                  {loading ? "Renewing..." : "Renew Membership"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
