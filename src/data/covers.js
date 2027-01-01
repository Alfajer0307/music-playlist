// 封面用纯 CSS 渐变生成，避免依赖外部图片，离线也能正常显示
export const covers = [
  'linear-gradient(135deg, #7f7bf2 0%, #4dd4ff 100%)',
  'linear-gradient(135deg, #ff8fb1 0%, #ffc857 100%)',
  'linear-gradient(135deg, #5ee7df 0%, #b490ca 100%)',
  'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
]

export function coverOf(index) {
  return covers[index % covers.length]
}
