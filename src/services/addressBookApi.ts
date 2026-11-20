import { fetchWithTimeout } from '../lib/http';
import { SavedRecipient } from '../types/storage';

const RUBRICA_GET_URL = 'https://n8n.madani.agency/webhook/rubrica';
const RUBRICA_MANAGE_URL = 'https://n8n.madani.agency/webhook/rubrica-manage';

export interface AddressBookContactInput {
  destination: string;
  phoneNumber: string;
  shippingAddress: string;
  deliveryTime: string;
  specialInstructions: string;
}

interface RubricaGetResponse {
  success: boolean;
  contacts: SavedRecipient[];
}

const normalizeEmail = (email: string): string => (email || '').trim().toLowerCase();

export const fetchRemoteAddressBook = async (email: string): Promise<SavedRecipient[]> => {
  const studioEmail = normalizeEmail(email);
  if (!studioEmail) return [];

  try {
    const response = await fetchWithTimeout(
      `${RUBRICA_GET_URL}?email=${encodeURIComponent(studioEmail)}`,
      {},
      8000
    );
    if (!response.ok) return [];

    const data = (await response.json()) as RubricaGetResponse;
    return Array.isArray(data.contacts) ? data.contacts : [];
  } catch {
    return [];
  }
};

export const saveRemoteRecipients = async (
  email: string,
  contacts: AddressBookContactInput[]
): Promise<boolean> => {
  const studioEmail = normalizeEmail(email);
  const payload = contacts.filter(
    (c) => (c.destination || '').trim() || (c.shippingAddress || '').trim()
  );
  if (!studioEmail || payload.length === 0) return false;

  try {
    const response = await fetchWithTimeout(RUBRICA_MANAGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', email: studioEmail, contacts: payload }),
    }, 20000);
    return response.ok;
  } catch {
    return false;
  }
};

export const deleteRemoteRecipient = async (
  email: string,
  id: string
): Promise<boolean> => {
  const studioEmail = normalizeEmail(email);
  const contactId = (id || '').trim();
  if (!studioEmail || !contactId) return false;

  try {
    const response = await fetchWithTimeout(RUBRICA_MANAGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', email: studioEmail, id: contactId }),
    }, 20000);
    return response.ok;
  } catch {
    return false;
  }
};
