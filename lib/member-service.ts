import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
} from "firebase/firestore"
import { db } from "./firebase-config"

// ================= TYPES =================

export interface Member {
  id: string
  fullName: string
  phoneNumber: string
  email: string
  photoURL: string
  aadharPhotoURL: string
  membershipPlan: "Monthly" | "Quarterly" | "Yearly" | "Half-Yearly"
  membershipStartDate: string
  membershipEndDate: string
  status: "Active" | "Expired"
  isPaid: boolean
  createdAt: string
}

export interface CreateMemberData {
  fullName: string
  phoneNumber: string
  email: string
  photoURL: string
  aadharPhotoURL: string
  membershipPlan: "Monthly" | "Quarterly" | "Yearly" | "Half-Yearly"
  membershipStartDate: string
  isPaid: boolean
}

// ================= SERVICE =================

class MemberService {
  private collectionRef = collection(db, "members")

  // ---------- helpers ----------

  private calculateEndDate(startDate: string, plan: string): string {
    const start = new Date(startDate)
    const months =
      plan === "Monthly" ? 1 :
      plan === "Quarterly" ? 3 :
      plan === "Half-Yearly" ? 6 : 12

    start.setMonth(start.getMonth() + months)
    return start.toISOString().split("T")[0]
  }

  // ---------- CREATE ----------

  async createMember(data: CreateMemberData): Promise<string> {
    const endDate = this.calculateEndDate(
      data.membershipStartDate,
      data.membershipPlan
    )

    const docRef = await addDoc(this.collectionRef, {
      ...data,
      membershipEndDate: endDate,
      status: "Active",
      createdAt: new Date().toISOString(),
    })

    return docRef.id
  }

  // ---------- UPDATE ----------

  async updateMember(id: string, updates: Partial<Member>): Promise<void> {
    const ref = doc(db, "members", id)
    await updateDoc(ref, updates)
  }

  // ---------- RENEW ----------

  async renewMembership(
    id: string,
    newPlan: Member["membershipPlan"],
    isPaid: boolean
  ): Promise<void> {
    const startDate = new Date().toISOString().split("T")[0]
    const endDate = this.calculateEndDate(startDate, newPlan)

    const ref = doc(db, "members", id)
    await updateDoc(ref, {
      membershipPlan: newPlan,
      membershipStartDate: startDate,
      membershipEndDate: endDate,
      status: "Active",
      isPaid,
    })
  }

  // ---------- DELETE ----------

  async deleteMember(id: string): Promise<void> {
    await deleteDoc(doc(db, "members", id))
  }

  // ---------- READ (REALTIME) ----------

  onMembersChange(callback: (members: Member[]) => void): () => void {
    return onSnapshot(this.collectionRef, (snapshot) => {
      const members: Member[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Member, "id">),
      }))

      const sorted = members.sort(
        (a, b) =>
          new Date(a.membershipEndDate).getTime() -
          new Date(b.membershipEndDate).getTime()
      )

      callback(sorted)
    })
  }

  // ---------- SEARCH ----------

  async searchMembers(searchTerm: string): Promise<Member[]> {
    const snapshot = await getDocs(this.collectionRef)
    const term = searchTerm.toLowerCase()

    return snapshot.docs
      .map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Member, "id">),
      }))
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(term) ||
          m.phoneNumber.includes(term)
      )
  }
}

export default new MemberService()
