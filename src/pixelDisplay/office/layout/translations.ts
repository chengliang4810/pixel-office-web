const FURNITURE_LABELS: Record<string, string> = {
  BIN: '垃圾桶',
  BOOKSHELF: '书架',
  CACTUS: '仙人掌',
  CLOCK: '时钟',
  COFFEE: '咖啡',
  COFFEE_TABLE: '茶几',
  CUSHIONED_BENCH: '软垫长椅',
  CUSHIONED_CHAIR: '软垫椅',
  DESK: '办公桌',
  DOUBLE_BOOKSHELF: '双层书架',
  HANGING_PLANT: '吊盆植物',
  LARGE_PAINTING: '大挂画',
  LARGE_PLANT: '大型盆栽',
  PC: '电脑',
  PLANT: '盆栽',
  PLANT_2: '盆栽',
  POT: '花盆',
  SMALL_PAINTING: '小挂画',
  SMALL_PAINTING_2: '小挂画',
  SMALL_TABLE: '小桌',
  SOFA: '沙发',
  TABLE: '桌子',
  TABLE_FRONT: '桌子',
  WHITEBOARD: '白板',
  WOODEN_BENCH: '木长椅',
  WOODEN_CHAIR: '木椅',
};

function normalizeType(type: string): string {
  return type
    .replace(/:left$/i, '')
    .replace(/_(FRONT|BACK|SIDE|LEFT|RIGHT)(_(ON_\d+|OFF|ON))?$/i, '')
    .replace(/_(ON_\d+|OFF|ON)$/i, '');
}

export function translateFurnitureLabel(label: string, type: string): string {
  const translated = FURNITURE_LABELS[normalizeType(type)];
  if (translated) return translated;
  return label;
}
