export const createFavor = (data) => ({
  id: data.id || null,
  title: data.title || '',
  description: data.description || '',
  compensation: data.compensation || '',
  requesterId: data.requesterId || '',
  requesterName: data.requesterName || '',
  helperId: data.helperId || null,
  status: data.status || 'Open',
  createdAt: data.createdAt || new Date(),
});