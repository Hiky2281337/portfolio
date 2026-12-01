"""Turn the raw job-ad export (semicolon CSV, Russian headers) into the compact
JSON the page loads. Usage: python3 tools/prepare_data.py path/to/export.csv"""
import csv, json, sys
from collections import Counter

CATEGORIES = {
    'Маркетинг, SMM, контент, медиабаинг': 'Marketing & content',
    'Продажи, лидген, бизнес-девелопмент': 'Sales & lead gen',
    'Разработка (программирование)': 'Software development',
    'Data, AI / ML, разметка и обучение ИИ': 'Data & AI',
    'Колл-центр, чаты, поддержка клиентов': 'Customer support',
    'Дизайн, видео, 3D, креатив': 'Design & video',
    'DevOps, сисадмин, техподдержка, безопасность': 'DevOps & IT',
    'HR, рекрутинг': 'HR & recruiting',
    'Инженерия, hardware, оборонка (MilTech)': 'Engineering & defence tech',
    'QA / тестирование': 'QA & testing',
    'Финансы, бухгалтерия, юриспруденция': 'Finance & legal',
    'Управление проектами и продуктом, бизнес-анализ': 'Product & projects',
    'Ассистенты, администрирование, ввод данных': 'Assistants & admin',
    'Офлайн: курьеры, склад, производство, сервис': 'Offline work',
}
LEVELS = {'Лёгкий вход': 0, 'Средний': 1, 'Сложный': 2, 'Экспертный': 3}
ENGLISH = {'': 0, 'нужен (уровень не указан)': 1, 'A2': 2, 'B1': 2, 'B2': 3, 'C1': 4, 'C2': 4}

def region(r):
    if r == 'Украина': return 0
    if r == 'Украина (фриланс)': return 1
    if r.startswith('Украина / удалённо'): return 2
    if r.startswith('Германия'): return 3
    return 4  # remote, international

def num(x):
    try: return round(float(x))
    except (TypeError, ValueError): return None

rows = list(csv.DictReader(open(sys.argv[1], encoding='utf-8-sig'), delimiter=';'))
boards = [b for b, _ in Counter(r['Площадка'] for r in rows).most_common()]
cats = [c for c, _ in Counter(CATEGORIES.get(r['Категория'], 'Teaching & other') for r in rows).most_common() if c != 'Teaching & other'] + ['Teaching & other']

ads = []
for r in rows:
    title = ' '.join(r['Вакансия'].split())
    ads.append([
        boards.index(r['Площадка']),
        region(r['Регион']),
        cats.index(CATEGORIES.get(r['Категория'], 'Teaching & other')),
        LEVELS[r['Сложность']],
        1 if r['Удалённо'] == 'да' else 0,
        num(r['Зарплата $/мес (медиана)']),
        num(r['Опыт, лет']),
        ENGLISH[r['Английский']],
        1 if 'немецк' in r['Другие языки'] else 0,
        title[:72] + ('…' if len(title) > 72 else ''),
    ])

out = {
    'collected': '2026-12-01',
    'fields': ['board', 'region', 'category', 'level', 'remote', 'salary', 'experience', 'english', 'german', 'title'],
    'boards': boards,
    'regions': ['Ukraine', 'Ukraine, freelance', 'Ukraine, remote for foreign clients', 'Germany and the EU', 'Remote, international'],
    'categories': cats,
    'levels': ['Entry level', 'Mid level', 'Senior', 'Expert'],
    'english': ['Not mentioned', 'Required, level not given', 'A2–B1', 'B2', 'C1–C2'],
    'ads': ads,
}
json.dump(out, open('data/ads.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(ads), 'ads;', boards, cats)
