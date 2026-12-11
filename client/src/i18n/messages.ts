export type Locale = 'ja' | 'en';

export type MessageKey =
  | 'nav.home'
  | 'nav.owners'
  | 'nav.ownersFind'
  | 'nav.vets'
  | 'nav.vetsList'
  | 'nav.error'
  | 'nav.errorTitle'
  | 'welcome.title'
  | 'welcome.petsAlt'
  | 'owner.new'
  | 'owner.edit'
  | 'owner.firstName'
  | 'owner.lastName'
  | 'owner.address'
  | 'owner.city'
  | 'owner.telephone'
  | 'owner.register'
  | 'owner.update'
  | 'owner.find'
  | 'owner.lastNameFilter'
  | 'owner.search'
  | 'owner.add'
  | 'owner.found'
  | 'pet.new'
  | 'pet.edit'
  | 'pet.name'
  | 'pet.birthDate'
  | 'pet.type'
  | 'pet.owner'
  | 'visit.date'
  | 'visit.description'
  | 'visit.new'
  | 'visit.add'
  | 'visit.pet'
  | 'loading'
  | 'vets.title'
  | 'vets.name'
  | 'vets.specialties'
  | 'vets.none'
  | 'error.title'
  | 'error.status'
  | 'error.message'
  | 'error.type'
  | 'error.fetchFailed'
  | 'error.unknown'
  | 'table.name'
  | 'table.address'
  | 'table.city'
  | 'table.telephone'
  | 'table.pets'
  | 'table.petTypes'
  | 'validation.notEmpty'
  | 'validation.digits'

type Catalog = { [K in MessageKey]: string };

export const messages: Record<Locale, Catalog> = {
  ja: {
    'nav.home': 'ホーム',
    'nav.owners': '飼い主',
    'nav.ownersFind': '飼い主を探す',
    'nav.vets': '獣医師',
    'nav.vetsList': '獣医師一覧',
    'nav.error': 'エラー',
    'nav.errorTitle': 'エラー画面の確認',
    'welcome.title': 'ようこそ',
    'welcome.petsAlt': 'ペット',
    'owner.new': '飼い主の新規登録',
    'owner.edit': '飼い主の編集',
    'owner.firstName': '名',
    'owner.lastName': '姓',
    'owner.address': '住所',
    'owner.city': '市区町村',
    'owner.telephone': '電話番号',
    'owner.register': '登録',
    'owner.update': '更新',
    'owner.find': '飼い主を探す',
    'owner.lastNameFilter': '姓',
    'owner.search': '検索',
    'owner.add': '飼い主を追加',
    'owner.found': '{count} 件の飼い主が見つかりました',
    'pet.new': 'ペットの登録',
    'pet.edit': 'ペットの更新',
    'pet.name': '名前',
    'pet.birthDate': '生年月日',
    'pet.type': '種別',
    'pet.owner': '飼い主',
    'visit.date': '来院日',
    'visit.description': '来院内容',
    'visit.new': '来院の登録',
    'visit.add': '来院を追加',
    'visit.pet': 'ペット',
    'loading': '読み込み中…',
    'vets.title': '獣医師',
    'vets.name': '氏名',
    'vets.specialties': '専門',
    'vets.none': 'なし',
    'error.title': 'エラーが発生しました',
    'error.status': 'ステータス',
    'error.message': 'メッセージ',
    'error.type': '種別',
    'error.fetchFailed': 'エラー情報の取得に失敗しました。',
    'error.unknown': '不明なエラー',
    'table.name': '氏名',
    'table.address': '住所',
    'table.city': '市区町村',
    'table.telephone': '電話番号',
    'table.pets': 'ペット',
    'table.petTypes': 'ペットの種類',
    'validation.notEmpty': '1文字以上入力してください',
    'validation.digits': '{digits}桁以内の数字で入力してください'
  },
  en: {
    'nav.home': 'Home',
    'nav.owners': 'Owners',
    'nav.ownersFind': 'Find owners',
    'nav.vets': 'Veterinarians',
    'nav.vetsList': 'Veterinarians',
    'nav.error': 'Error',
    'nav.errorTitle': 'Trigger an Error',
    'welcome.title': 'Welcome',
    'welcome.petsAlt': 'pets',
    'owner.new': 'New Owner',
    'owner.edit': 'Edit Owner',
    'owner.firstName': 'First Name',
    'owner.lastName': 'Last Name',
    'owner.address': 'Address',
    'owner.city': 'City',
    'owner.telephone': 'Telephone',
    'owner.register': 'Add Owner',
    'owner.update': 'Update Owner',
    'owner.find': 'Find Owners',
    'owner.lastNameFilter': 'Last name',
    'owner.search': 'Find Owner',
    'owner.add': 'Add Owner',
    'owner.found': '{count} Owners found',
    'pet.new': 'Add Pet',
    'pet.edit': 'Update Pet',
    'pet.name': 'Name',
    'pet.birthDate': 'Birth Date',
    'pet.type': 'Type',
    'pet.owner': 'Owner',
    'visit.date': 'Date',
    'visit.description': 'Description',
    'visit.new': 'Add Visit',
    'visit.add': 'Add Visit',
    'visit.pet': 'Pet',
    'loading': 'Loading…',
    'vets.title': 'Veterinarians',
    'vets.name': 'Name',
    'vets.specialties': 'Specialties',
    'vets.none': 'none',
    'error.title': 'Something happened...',
    'error.status': 'Status',
    'error.message': 'Message',
    'error.type': 'Type',
    'error.fetchFailed': 'Failed to load error details.',
    'error.unknown': 'Unknown error',
    'table.name': 'Name',
    'table.address': 'Address',
    'table.city': 'City',
    'table.telephone': 'Telephone',
    'table.pets': 'Pets',
    'table.petTypes': 'Pet types',
    'validation.notEmpty': 'Enter at least 1 character',
    'validation.digits': 'Enter up to {digits} digits'
  }
};
