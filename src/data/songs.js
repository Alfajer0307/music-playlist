// 初始歌单数据（首次进入时写入 localStorage，之后完全由本地缓存驱动）
export const seedSongs = [
  { id: 's1', title: '晴天', artist: '周杰伦', album: '叶惠美', duration: 269, favorite: true, rating: 5, cover: 0 },
  { id: 's2', title: '稻香', artist: '周杰伦', album: '魔杰座', duration: 223, favorite: false, rating: 4, cover: 1 },
  { id: 's3', title: '起风了', artist: '买辣椒也用券', album: '起风了', duration: 325, favorite: true, rating: 5, cover: 2 },
  { id: 's4', title: '夜空中最亮的星', artist: '逃跑计划', album: '世界', duration: 252, favorite: false, rating: 4, cover: 3 },
  { id: 's5', title: 'Shape of You', artist: 'Ed Sheeran', album: '÷ (Divide)', duration: 233, favorite: false, rating: 3, cover: 4 },
  { id: 's6', title: 'Blinding Lights', artist: 'The Weeknd', album: 'After Hours', duration: 200, favorite: true, rating: 4, cover: 5 },
  { id: 's7', title: '海阔天空', artist: 'Beyond', album: '乐与怒', duration: 326, favorite: false, rating: 5, cover: 0 },
  { id: 's8', title: '平凡之路', artist: '朴树', album: '猎户星座', duration: 303, favorite: false, rating: 4, cover: 1 },
  { id: 's9', title: '海底', artist: '一支榴莲', album: '海底', duration: 279, favorite: false, rating: 3, cover: 2 },
  { id: 's10', title: 'Flowers', artist: 'Miley Cyrus', album: 'Endless Summer Vacation', duration: 200, favorite: true, rating: 3, cover: 3 },
].map((song, index) => ({ ...song, addedAt: Date.now() - (10 - index) * 86400000 }))
