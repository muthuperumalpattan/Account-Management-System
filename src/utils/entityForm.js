export const buildEntityPayload = (formData) => ({
    name: formData.name?.trim() ?? '',
    phone: formData.phone?.trim() ?? '',
    address: formData.address?.trim() ?? '',
    email: formData.email?.trim() || null,
    openingBalance: Number.isFinite(parseFloat(formData.openingBalance))
        ? parseFloat(formData.openingBalance)
        : 0,
});

export const entityFormFromRecord = (record) => ({
    name: record.name ?? '',
    phone: record.phone ?? '',
    address: record.address ?? '',
    email: record.email ?? '',
    openingBalance: record.openingBalance ?? 0,
});
