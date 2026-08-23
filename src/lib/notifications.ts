// src/lib/notifications.ts
// Reusable Notification Pipeline for Revio Platform

export interface NotificationPayload {
  type: "lead" | "booking" | "inquiry" | "valuation" | "consultation";
  customerName: string;
  phone: string;
  email?: string;
  vehicleTitle?: string;
  location?: string;
  notes?: string;
  preferredDate?: string;
}

export async function notifyStaff(payload: NotificationPayload) {
  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: payload.customerName,
        phone: payload.phone,
        email: payload.email || '',
        vehicleTitle: payload.vehicleTitle || '',
        location: payload.location || 'Windhoek',
        type: payload.type,
        notes: payload.notes || '',
        preferredDate: payload.preferredDate || ''
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      console.warn("API /api/notify returned error:", errData);
      return { success: false, error: errData.error || 'Server error' };
    }

    return await res.json();
  } catch (err: any) {
    console.warn("Failed to dispatch notifyStaff:", err);
    return { success: false, error: err.message };
  }
}
