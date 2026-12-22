export const DESIGN_PLATFORMS = [
  { id: 'Figma', name: 'Figma', defaultUrl: 'https://www.figma.com/file/', badgeBg: 'bg-[#FFF0E8] text-[#F26A38]' },
  { id: 'Canva', name: 'Canva', defaultUrl: 'https://www.canva.com/design/', badgeBg: 'bg-[#E0F2FE] text-[#0284C7]' },
  { id: 'Adobe Express', name: 'Adobe Express', defaultUrl: 'https://new.express.adobe.com/', badgeBg: 'bg-[#FCEBE9] text-[#C83E36]' },
  { id: 'Adobe Creative Cloud', name: 'Adobe Creative Cloud', defaultUrl: 'https://assets.adobe.com/files/', badgeBg: 'bg-[#FCEBE9] text-[#C83E36]' },
  { id: 'Adobe Illustrator', name: 'Adobe Illustrator', defaultUrl: 'https://assets.adobe.com/files/', badgeBg: 'bg-[#FEF3C7] text-[#B45309]' },
  { id: 'Adobe Photoshop', name: 'Adobe Photoshop', defaultUrl: 'https://assets.adobe.com/files/', badgeBg: 'bg-[#E0E7FF] text-[#3730A3]' },
  { id: 'Penpot', name: 'Penpot', defaultUrl: 'https://design.penpot.app/', badgeBg: 'bg-[#F3E8FF] text-[#7E22CE]' },
  { id: 'Other', name: 'Platform Lainnya', defaultUrl: 'https://', badgeBg: 'bg-gray-100 text-gray-700' }
];

export function getPlatformMeta(name = '') {
  return DESIGN_PLATFORMS.find(p => p.id.toLowerCase() === name.toLowerCase()) || DESIGN_PLATFORMS[0];
}