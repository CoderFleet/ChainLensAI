import prisma from "./db";

export async function getWatchedAddresses(): Promise<string[]> {
  const addresses = await prisma.watchedAddress.findMany();
  return addresses.map(a => a.address.toLowerCase());
}

export async function addWatchedAddress(address: string) {
  await prisma.watchedAddress.upsert({
    where: { address: address.toLowerCase() },
    update: {},
    create: { address: address.toLowerCase() }
  });
}
