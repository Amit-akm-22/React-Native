/**
 * Formats dates for the conversation list row (e.g. "19/12" matching the reference UI).
 */
export function formatConversationDate(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function formatMessageTime(dateInput) {
  if (!dateInput) return '';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function formatCurrencyINR(amount) {
  const num = Number(amount || 0);
  return `₹${num.toFixed(2)}`;
}

export function formatCommunityCount(count) {
  const num = Number(count || 0);
  if (num >= 10000) {
    return `${num.toLocaleString()}+`;
  }
  return num.toLocaleString();
}
