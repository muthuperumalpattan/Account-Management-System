export const normalizeEntityPayload = ({ name, phone, address, email, openingBalance }) => ({
    name: name?.trim() ?? '',
    phone: phone?.trim() ?? '',
    address: address?.trim() ?? '',
    email: email?.trim() || null,
    openingBalance: Number.isFinite(parseFloat(openingBalance)) ? parseFloat(openingBalance) : 0,
});
