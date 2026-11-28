export interface WhatsAppSendResult {
  success: boolean;
  provider: "GATEWAY" | "SIMULATION";
  detail: string;
}

/**
 * Mengirim pesan WhatsApp ke nomor pasien.
 * Jika WHATSAPP_API_URL belum dikonfigurasi, sistem mencatat sebagai simulasi yang berhasil
 * agar alur reminder dan logging tetap berjalan untuk pengujian.
 */
export async function sendWhatsAppMessage(phone: string, message: string): Promise<WhatsAppSendResult> {
  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;

  if (!apiUrl || !apiToken) {
    return {
      success: true,
      provider: "SIMULATION",
      detail: `[Simulasi WA ke ${phone}] ${message}`,
    };
  }

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: apiToken,
      },
      body: JSON.stringify({
        target: phone,
        message,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { success: false, provider: "GATEWAY", detail: text || `HTTP ${res.status}` };
    }

    return { success: true, provider: "GATEWAY", detail: "Terkirim via WhatsApp Gateway" };
  } catch (error) {
    return {
      success: false,
      provider: "GATEWAY",
      detail: error instanceof Error ? error.message : "Gagal menghubungi WhatsApp Gateway",
    };
  }
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const normalized = phone.replace(/[^0-9]/g, "");
  const intl = normalized.startsWith("0") ? `62${normalized.slice(1)}` : normalized;
  return `https://wa.me/${intl}?text=${encodeURIComponent(message)}`;
}
