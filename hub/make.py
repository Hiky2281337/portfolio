# Builds the portfolio hub in two languages from one template:
#   python3 hub/make.py   ->  index.html (English) and uk/index.html (Ukrainian)
# No framework and no npm: the page is plain HTML, one stylesheet and one small script.
import html
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://hiky2281337.github.io/portfolio/'

CONTACT = {
    'tg': 'hiky_drop',
    'mail': 'paneartyre@gmail.com',
    'phone': '+380675603579',
    'phone_text': '+380 67 560 35 79',
    'ig': 'myron.martnv',
}

ICON = {
    'arrow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    'down': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    'tg': '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.4 4.3 2.9 11.4c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.5-1.5zM8.7 14l9.5-6c.5-.3.9-.1.5.2l-8.1 7.3-.3 3.4z"/></svg>',
    'mail': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
    'phone': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    'copy': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    'ig': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
}

# The eight sites. Text is per language; colours live in hub.css (.tile--<id>).
PROJECTS = [
    dict(id='obzharka', path='01-obzharka/', name='Obzharka', stack=['GSAP', 'Lenis', 'Scroll video', 'Cart']),
    dict(id='krok', path='02-krok/', name='KROK One', stack=['three.js', 'GSAP', '3D model']),
    dict(id='orbita', path='03-orbita/', name='Orbita', stack=['three.js', 'WebGL', 'GSAP']),
    dict(id='ledgerly', path='04-ledgerly/', name='Ledgerly', stack=['React', 'GSAP', 'Lenis']),
    dict(id='desk', path='05-remote-desk/', name='The Remote Desk', stack=['D3.js', 'Real data', 'SVG']),
    dict(id='obrys', path='06-obrys/', name='OBRYS', stack=['Eleventy', 'Multi-page', 'View Transitions']),
    dict(id='shum', path='07-shum/', name='SHUM', stack=['Svelte 5', 'Web Audio', 'Canvas']),
    dict(id='budka', path='08-budka/', name='BUDKA', stack=['Vue 3', 'Vite', 'Mobile app']),
]

# Plain-word tags get a Ukrainian label; technology names stay as they are.
STACK_UK = {'Scroll video': 'Відео при прокрутці', 'Cart': 'Кошик', '3D model': '3D-модель', 'Real data': 'Реальні дані',
            'Multi-page': 'Багатосторінковий', 'Mobile app': 'Мобільний застосунок'}

T = {
    'en': dict(
        lang='en',
        title='Myron Martynov · Websites and web apps for business',
        desc='Web developer from Ukraine. Online shops, product pages, company websites, event sites and ordering apps. Eight working sites you can open and click through.',
        skip='Skip to the projects',
        nav=[('#work', 'Work'), ('#services', 'Services'), ('#process', 'How we work'), ('#contact', 'Contact')],
        hero_label='Web developer · Ukraine · works remotely',
        h1='Websites your clients will <em>remember</em>.',
        lead='I’m Myron, a web developer from Ukraine. I build online shops, product pages, company websites, event sites and ordering apps. Open any of the eight below and click around: they all work, on a phone too.',
        cta_work='See the 8 sites',
        cta_tg='Message me on Telegram',
        facts=['Live in 7 days or less', '8 working sites', 'Every page checked on phones', 'English C1 · Ukrainian', 'Remote: Ukraine and EU'],
        work_h='Eight sites you can open right now',
        work_p='Each one is made for a different kind of business, with its own design and its own technology. Tap a card to open the site; the Portfolio button in its corner brings you back here.',
        keys='Tip: press <kbd>1</kbd>–<kbd>8</kbd> on your keyboard to open a project.',
        honest='Seven of these are concept projects: the brands, prices and people are made up, so you can try everything freely, from the cart to the checkout. Nothing is charged. The data story (05) is built on real job ads.',
        try_h='Try on the site',
        good_h='Good for',
        open='Open the site',
        p={
            'obzharka': dict(
                type='Coffee roastery · online shop',
                desc='A shop for a small coffee roastery in Kyiv. The first screen is a video that moves with your scroll: beans go into the roaster and come out as a cup of coffee.',
                tries=['Scroll the video on the first screen', 'Pick a coffee and add it to the cart', 'Let the brew calculator work out coffee and water for your cup', 'Set up a monthly coffee subscription'],
                good='Coffee shops, bakeries, food producers, any small shop that sells online.'),
            'krok': dict(
                type='Running shoe · product launch page',
                desc='A launch page for a running shoe designed in Kyiv. The shoe turns in 3D as you scroll, and you can change its colour, the way you would look at it in a real shop.',
                tries=['Spin the shoe in 3D', 'Choose one of three colours', 'Sign up for the Saturday run club'],
                good='Brands launching one hero product: shoes, clothing, gadgets, furniture, cosmetics.'),
            'orbita': dict(
                type='Space launch company · tech website',
                desc='A site for a company that sells places for small satellites on a shared rocket. A 3D Earth, a launch you follow second by second, and a tool that prices your slot.',
                tries=['Turn the globe and compare three orbits', 'Scroll through the launch, from the pad to orbit', 'Configure a satellite slot and see its price'],
                good='Tech and engineering companies, startups, B2B firms with a complex product to explain.'),
            'ledgerly': dict(
                type='Finance app · SaaS landing page',
                desc='A landing page for an app that helps Ukrainian freelancers bill EU clients and set aside their 5% tax. The first screen cycles through the app’s own screens, and a working version sits right under it.',
                tries=['Write an invoice and “receive” the payment', 'Watch 5% go to the tax pot on its own', 'Work out how much you would save on fees', 'Scroll and watch the ledger open up'],
                good='Apps and online services, fintech, any product sold by subscription.'),
            'desk': dict(
                type='Data story · interactive report',
                desc='An interactive article built from 732 real job ads collected in one day. Every dot is one ad, and the dots regroup into charts as you read.',
                tries=['Scroll and watch the dots form charts', 'See which fields hire remotely', 'Compare pay and the English level asked for', 'On a phone, the charts change one by one as you scroll'],
                good='Research, annual reports, NGOs, media, any company that wants people to understand its numbers.'),
            'obrys': dict(
                type='Architecture studio · multi-page website',
                desc='A website for an architecture studio in Lviv, with a separate page for every project. Pages flow into each other, and the project photo travels with you from the list to the project page.',
                tries=['Open a project and go back to the list', 'Drag the photo gallery sideways', 'Look through the studio’s numbers and index of work'],
                good='Architects, designers, agencies, clinics, law firms: anyone who presents work or services over several pages.'),
            'shum': dict(
                type='Music festival · event website',
                desc='A site for a three-night techno festival. Every artist has their own beat, generated live in the browser, so you hear the line-up instead of only reading it.',
                tries=['Turn the sound on and switch between artists', 'Build your own plan in the timetable', 'Choose tickets and go through the checkout', 'Find answers in the FAQ'],
                good='Festivals, concerts, clubs, conferences: any event that sells tickets.'),
            'budka': dict(
                type='Food market · mobile ordering app',
                desc='An ordering app for a street-food market: one cart for seven stalls, live queue times and a pickup number. Best opened on a phone; on a computer it runs inside a phone frame.',
                tries=['Order from two different stalls in one cart', 'Pay (demo) and watch the order get ready', 'Get a notification when your food is ready', 'Find the stall on the market map'],
                good='Cafés, restaurants, food courts, delivery, any business where customers order from their phone.'),
        },
        srv_h='What I can build for you',
        srv_p='Pick what is closest to your business. If you need something else, write to me and we will work it out.',
        srv_ex='Example:',
        services=[
            ('Landing page', 'One page that explains your product or offer and gets people to buy, sign up or call.', [('02', 'KROK One'), ('04', 'Ledgerly')]),
            ('Online shop', 'A catalogue with a cart, product options and a clear way to pay.', [('01', 'Obzharka')]),
            ('Company website', 'Several pages about your services, team and projects, with contacts and a map.', [('06', 'OBRYS')]),
            ('Event website', 'Programme, timetable, tickets and everything guests need to know.', [('07', 'SHUM')]),
            ('Web app or ordering tool', 'Ordering, booking or a calculator that customers use from their phone.', [('08', 'BUDKA'), ('03', 'Orbita')]),
            ('Interactive report', 'Your numbers turned into a story people actually read to the end.', [('05', 'The Remote Desk')]),
        ],
        proc_h='How we work together',
        proc_p=('From your first message to a live site: ', 'up to one week.', ' You see progress every day, not just the result at the end.'),
        steps=[
            ('Day 1', 'Tell me about your business', 'A short call or messages in Telegram. I ask what you sell, who your customers are and what the site should do.'),
            ('Days 1–2', 'Structure and design', 'I propose the pages and the look. You see it before any code is written and can change anything.'),
            ('Days 3–6', 'Building', 'You get a link and watch the site come together. I check every page on phones and computers.'),
            ('Day 7', 'Launch', 'I put the site on your domain, show you how to update it and stay in touch for fixes.'),
        ],
        about_h='About me',
        about=[
            'I’m Myron Martynov, a web developer from Ukraine. I like sites where something happens when you scroll, tap or drag, but only when it helps the visitor understand what you sell.',
            'I work with modern tools, including AI coding assistants, which lets me build faster. Then I test every page by hand on phones and computers. I work with clients in Ukraine and across Europe.',
        ],
        about_dl=[
            ('Based in', 'Ukraine, working remotely'),
            ('Languages', 'Ukrainian, English (C1, IELTS)'),
            ('Builds with', 'HTML, CSS, JavaScript, React, Vue, Svelte, three.js, GSAP, D3, Eleventy'),
            ('You get', 'A fast site that works on phones, on your own domain, with its source code'),
        ],
        c_h='Let’s talk about your website',
        c_p='Write to me on Telegram or by email. Tell me what your business does and what you need, and I will reply with questions and a rough plan.',
        c_labels=dict(tg='Telegram', mail='Email', phone='Phone', ig='Instagram'),
        copy='Copy email',
        quick='All eight sites',
        built='Built with',
        locale='en_US',
        copied='Email copied',
        c_meta='I reply in Ukrainian or English.',
        foot_l='© 2026 Myron Martynov',
        foot_r='Sites 01–08 are demo projects; 05 uses real data. Photos and video in them: Mixkit (free licence).',
        other=('uk/', 'UA', 'Українською'),
    ),
    'uk': dict(
        lang='uk',
        title='Мирон Мартинов · Сайти та вебзастосунки для бізнесу',
        desc='Веброзробник з України. Інтернет-магазини, сторінки продуктів, сайти компаній, сайти подій і застосунки для замовлень. Вісім робочих сайтів, які можна відкрити й спробувати.',
        skip='Перейти до проєктів',
        nav=[('#work', 'Роботи'), ('#services', 'Послуги'), ('#process', 'Як працюємо'), ('#contact', 'Контакти')],
        hero_label='Веброзробник · Україна · віддалено',
        h1='Сайти, які ваші клієнти <em>запам’ятають</em>.',
        lead='Я Мирон, веброзробник з України. Створюю інтернет-магазини, сторінки продуктів, сайти компаній, сайти подій і застосунки для замовлень. Відкрийте будь-який із восьми сайтів нижче й спробуйте: усі працюють, і на телефоні теж.',
        cta_work='Дивитися 8 сайтів',
        cta_tg='Написати в Telegram',
        facts=['Готовий сайт — до 7 днів', '8 робочих сайтів', 'Кожна сторінка перевірена на телефонах', 'Українська · English C1', 'Віддалено: Україна та ЄС'],
        work_h='Вісім сайтів, які можна відкрити просто зараз',
        work_p='Кожен зроблено для іншого типу бізнесу, з власним дизайном і власною технологією. Натисніть на картку, щоб відкрити сайт, а кнопка «Портфоліо» в його кутку поверне вас сюди. Самі сайти англійською мовою.',
        keys='Порада: натисніть <kbd>1</kbd>–<kbd>8</kbd> на клавіатурі, щоб відкрити проєкт.',
        honest='Сім із них — концепт-проєкти: бренди, ціни й люди вигадані, тож можна спокійно спробувати все, від кошика до оформлення замовлення. Гроші ніде не списуються. Історія з даними (05) побудована на реальних вакансіях.',
        try_h='Що спробувати на сайті',
        good_h='Кому підійде',
        open='Відкрити сайт',
        p={
            'obzharka': dict(
                type='Обсмажувальня кави · інтернет-магазин',
                desc='Магазин для невеликої обсмажувальні кави в Києві. Перший екран — відео, яке рухається, коли ви гортаєте сторінку: зерна потрапляють у ростер і стають чашкою кави.',
                tries=['Прокрутіть відео на першому екрані', 'Оберіть каву й додайте її в кошик', 'Калькулятор порахує, скільки кави й води потрібно на чашку', 'Оформіть щомісячну підписку на каву'],
                good='Кав’ярні, пекарні, виробники їжі, будь-який невеликий магазин, що продає онлайн.'),
            'krok': dict(
                type='Бігові кросівки · сторінка запуску продукту',
                desc='Сторінка запуску бігових кросівок, створених у Києві. Кросівка обертається в 3D, коли ви гортаєте сторінку, і можна змінити її колір — так, як роздивляються товар у справжньому магазині.',
                tries=['Покрутіть кросівку в 3D', 'Оберіть один із трьох кольорів', 'Запишіться в суботній біговий клуб'],
                good='Бренди, що запускають один головний продукт: взуття, одяг, гаджети, меблі, косметика.'),
            'orbita': dict(
                type='Космічна компанія · сайт технологічного бізнесу',
                desc='Сайт компанії, що продає місця для малих супутників на спільній ракеті. 3D-Земля, запуск, за яким можна стежити посекундно, та інструмент, що рахує ціну вашого місця.',
                tries=['Покрутіть глобус і порівняйте три орбіти', 'Прогорніть запуск від стартового майданчика до орбіти', 'Налаштуйте місце для супутника й побачте його ціну'],
                good='Технологічні та інженерні компанії, стартапи, B2B-бізнес зі складним продуктом.'),
            'ledgerly': dict(
                type='Фінансовий застосунок · лендінг онлайн-сервісу',
                desc='Лендінг застосунку, який допомагає українським ФОПам виставляти рахунки клієнтам з ЄС і відкладати 5% податку. Перший екран показує справжні екрани застосунку, а робоча версія — одразу під ним.',
                tries=['Створіть рахунок і «отримайте» оплату', 'Подивіться, як 5% самі йдуть на податки', 'Порахуйте, скільки заощадите на комісіях', 'Гортайте й дивіться, як відкривається книга обліку'],
                good='Застосунки й онлайн-сервіси, фінтех, будь-який продукт за підпискою.'),
            'desk': dict(
                type='Історія з даними · інтерактивний звіт',
                desc='Інтерактивна стаття на основі 732 реальних вакансій, зібраних за один день. Кожна точка — одна вакансія, і під час читання точки перебудовуються в графіки.',
                tries=['Прокрутіть сторінку й дивіться, як точки складаються в графіки', 'Подивіться, які сфери наймають віддалено', 'Порівняйте зарплати й потрібний рівень англійської', 'На телефоні графіки змінюються по черзі, поки ви гортаєте'],
                good='Дослідження, річні звіти, громадські організації, медіа, будь-яка компанія, яка хоче, щоб її цифри зрозуміли.'),
            'obrys': dict(
                type='Архітектурне бюро · багатосторінковий сайт',
                desc='Сайт архітектурного бюро у Львові з окремою сторінкою для кожного проєкту. Сторінки плавно перетікають одна в одну, а фото проєкту «переїжджає» зі списку на сторінку проєкту.',
                tries=['Відкрийте проєкт і поверніться до списку', 'Потягніть галерею фото вбік', 'Перегляньте цифри бюро та перелік робіт'],
                good='Архітектори, дизайнери, агенції, клініки, юристи — усі, хто показує роботи чи послуги на кількох сторінках.'),
            'shum': dict(
                type='Музичний фестиваль · сайт події',
                desc='Сайт техно-фестивалю на три ночі. У кожного артиста свій біт, який генерується наживо в браузері, тож склад артистів можна почути, а не лише прочитати.',
                tries=['Увімкніть звук і перемикайте артистів', 'Складіть власний план у розкладі', 'Оберіть квитки й пройдіть оформлення', 'Знайдіть відповіді в розділі запитань'],
                good='Фестивалі, концерти, клуби, конференції — будь-яка подія, що продає квитки.'),
            'budka': dict(
                type='Фуд-маркет · мобільний застосунок для замовлень',
                desc='Застосунок для замовлень на фуд-маркеті: один кошик на сім точок, черги в реальному часі та номер для видачі. Найкраще відкривати з телефона; на комп’ютері він працює в рамці телефона.',
                tries=['Замовте з двох різних точок в одному кошику', 'Оплатіть (демо) і стежте, як готується замовлення', 'Отримайте сповіщення, коли їжа готова', 'Знайдіть точку на мапі маркету'],
                good='Кав’ярні, ресторани, фуд-корти, доставка — будь-який бізнес, де клієнти замовляють з телефона.'),
        },
        srv_h='Що я можу зробити для вас',
        srv_p='Оберіть те, що найближче до вашого бізнесу. Якщо потрібне щось інше — напишіть, і ми разом розберемося.',
        srv_ex='Приклад:',
        services=[
            ('Лендінг', 'Одна сторінка, яка пояснює ваш продукт чи пропозицію і веде до покупки, заявки або дзвінка.', [('02', 'KROK One'), ('04', 'Ledgerly')]),
            ('Інтернет-магазин', 'Каталог із кошиком, варіантами товару та зрозумілою оплатою.', [('01', 'Obzharka')]),
            ('Сайт компанії', 'Кілька сторінок про ваші послуги, команду та проєкти, з контактами й мапою.', [('06', 'OBRYS')]),
            ('Сайт події', 'Програма, розклад, квитки й усе, що треба знати гостям.', [('07', 'SHUM')]),
            ('Вебзастосунок або сервіс замовлень', 'Замовлення, бронювання чи калькулятор, якими клієнти користуються з телефона.', [('08', 'BUDKA'), ('03', 'Orbita')]),
            ('Інтерактивний звіт', 'Ваші цифри у вигляді історії, яку справді дочитують до кінця.', [('05', 'The Remote Desk')]),
        ],
        proc_h='Як ми працюємо',
        proc_p=('Від першого повідомлення до готового сайту — ', 'до одного тижня.', ' Ви бачите прогрес щодня, а не лише результат наприкінці.'),
        steps=[
            ('День 1', 'Розкажіть про свій бізнес', 'Короткий дзвінок або переписка в Telegram. Я запитаю, що ви продаєте, хто ваші клієнти і що має робити сайт.'),
            ('Дні 1–2', 'Структура й дизайн', 'Я пропоную сторінки та вигляд сайту. Ви побачите все до початку розробки й зможете будь-що змінити.'),
            ('Дні 3–6', 'Розробка', 'Ви отримуєте посилання і бачите, як сайт збирається. Я перевіряю кожну сторінку на телефонах і комп’ютерах.'),
            ('День 7', 'Запуск', 'Я розміщую сайт на вашому домені, показую, як його оновлювати, і лишаюся на зв’язку для правок.'),
        ],
        about_h='Про мене',
        about=[
            'Я Мирон Мартинов, веброзробник з України. Люблю сайти, де щось відбувається, коли гортаєш, натискаєш чи тягнеш, але лише тоді, коли це допомагає відвідувачу зрозуміти, що ви продаєте.',
            'Я працюю з сучасними інструментами, зокрема з AI-асистентами для коду, тому роблю сайти швидше. А потім вручну перевіряю кожну сторінку на телефонах і комп’ютерах. Працюю з клієнтами в Україні та по всій Європі.',
        ],
        about_dl=[
            ('Звідки', 'Україна, працюю віддалено'),
            ('Мови', 'Українська, англійська (C1, IELTS)'),
            ('Технології', 'HTML, CSS, JavaScript, React, Vue, Svelte, three.js, GSAP, D3, Eleventy'),
            ('Ви отримуєте', 'Швидкий сайт, що працює на телефонах, на вашому домені та з вихідним кодом'),
        ],
        c_h='Поговорімо про ваш сайт',
        c_p='Напишіть мені в Telegram або на пошту. Розкажіть, чим займається ваш бізнес і що вам потрібно, — я відповім із запитаннями та приблизним планом.',
        c_labels=dict(tg='Telegram', mail='Пошта', phone='Телефон', ig='Instagram'),
        copy='Скопіювати пошту',
        quick='Усі вісім сайтів',
        built='Технології',
        locale='uk_UA',
        copied='Пошту скопійовано',
        c_meta='Відповідаю українською або англійською.',
        foot_l='© 2026 Мирон Мартинов',
        foot_r='Сайти 01–08 — демо-проєкти; 05 побудовано на реальних даних. Фото та відео в них: Mixkit (вільна ліцензія).',
        other=('../', 'EN', 'English'),
    ),
}


def page(code):
    t = T[code]
    pre = '' if code == 'en' else '../'
    e = html.escape
    c = CONTACT
    tiles = []
    for i, p in enumerate(PROJECTS, 1):
        x = t['p'][p['id']]
        tries = ''.join(f'<li>{e(s)}</li>' for s in x['tries'])
        stack = ''.join(f'<li>{e(STACK_UK.get(s, s) if code == "uk" else s)}</li>' for s in p['stack'])
        tiles.append(f'''
        <li>
          <a class="tile tile--{p['id']}" href="{pre}{p['path']}" data-key="{i}">
            <span class="t-top"><span class="t-no">{i:02d}</span><span>{e(x['type'])}</span></span>
            <span class="t-shot"><img src="{pre}hub/shots/{p['path'].strip('/')}.webp" width="800" height="500" alt="" {'loading="lazy" ' if i > 2 else ''}decoding="async"><video muted playsinline loop preload="none" data-src="{pre}hub/shots/{p['path'].strip('/')}.mp4" data-src-s="{pre}hub/shots/{p['path'].strip('/')}-s.mp4" aria-hidden="true" tabindex="-1"></video></span>
            <h3 class="t-name">{e(p['name'])}</h3>
            <p class="t-desc">{e(x['desc'])}</p>
            <div class="t-try">
              <h4>{e(t['try_h'])}</h4>
              <ul>{tries}</ul>
            </div>
            <div class="t-good">
              <h4>{e(t['good_h'])}</h4>
              <p>{e(x['good'])}</p>
            </div>
            <div class="t-foot">
              <ul class="t-stack" aria-label="{e(t['built'])}">{stack}</ul>
              <span class="t-open">{e(t['open'])} {ICON['arrow']}</span>
            </div>
          </a>
        </li>''')
    quick = ''.join(
        f'<li style="--i:{i}"><a href="{pre}{p["path"]}" class="q q--{p["id"]}"><span class="q-no">{i:02d}</span><span class="q-name">{e(p["name"])}</span><span class="q-type">{e(t["p"][p["id"]]["type"].split(" · ")[0])}</span>{ICON["arrow"]}</a></li>'
        for i, p in enumerate(PROJECTS, 1))
    paths = {p['name']: p['path'] for p in PROJECTS}
    services = ''.join(
        f'''<li><span class="label">{n:02d}</span><h3>{e(h)}</h3><p>{e(d)}</p><p class="ex">{e(t['srv_ex'])} '''
        + ', '.join(f'<a href="{pre}{paths[name]}">{num} {e(name)}</a>' for num, name in ex)
        + '</p></li>'
        for n, (h, d, ex) in enumerate(t['services'], 1)
    )
    spans = [(1, 1), (1, 2), (3, 6), (7, 7)]
    def week(a, b):
        cells = ''.join(f'<i{" class=on" if a <= n <= b else ""}></i>' for n in range(1, 8))
        return f'<span class="wk" aria-hidden="true">{cells}</span>'
    steps = ''.join(
        f'<li><span class="when">{e(w)}</span>{week(*spans[i])}<h3>{e(h)}</h3><p>{e(d)}</p></li>'
        for i, (w, h, d) in enumerate(t['steps']))
    about_p = ''.join(f'<p>{e(s)}</p>' for s in t['about'])
    about_dl = ''.join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in t['about_dl'])
    facts = ''.join(f'<li>{e(f)}</li>' for f in t['facts'])
    nav = ''.join(f'<a href="{h}">{e(l)}</a>' for h, l in t['nav'])
    o_href, o_short, o_long = t['other']
    here = 'EN' if code == 'en' else 'UA'
    lang_switch = (f'<span aria-current="true">{here}</span><a href="{o_href}" data-lang-go hreflang="{"uk" if code == "en" else "en"}" lang="{"uk" if code == "en" else "en"}" aria-label="{o_long}">{o_short}</a>'
                   if code == 'en' else
                   f'<a href="{o_href}" data-lang-go hreflang="en" lang="en" aria-label="{o_long}">{o_short}</a><span aria-current="true">{here}</span>')
    url = SITE if code == 'en' else SITE + 'uk/'
    L = t['c_labels']

    return f'''<!doctype html>
<html lang="{t['lang']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(t['title'])}</title>
<meta name="description" content="{e(t['desc'])}">
<meta name="theme-color" content="#f1f0eb">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{SITE}">
<link rel="alternate" hreflang="uk" href="{SITE}uk/">
<link rel="alternate" hreflang="x-default" href="{SITE}">
<link rel="prefetch" href="{o_href}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(t['title'])}">
<meta property="og:description" content="{e(t['desc'])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}hub/share-{code}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{t['locale']}">
<meta property="og:site_name" content="{'Myron Martynov' if code == 'en' else 'Мирон Мартинов'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{pre}hub/icon.svg" type="image/svg+xml">
<link rel="preload" href="{pre}hub/fonts/commissioner-{'latin' if code == 'en' else 'cyrillic'}-full-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{pre}hub/hub.css">
</head>
<body>
<a class="skip" href="#work">{e(t['skip'])}</a>

<header class="top">
  <div class="wrap">
    <a class="me" href="#top">{'Myron Martynov' if code == 'en' else 'Мирон Мартинов'}</a>
    <nav class="nav" aria-label="{'Sections' if code == 'en' else 'Розділи'}">{nav}</nav>
    <div class="lang">{lang_switch}</div>
  </div>
</header>

<main id="top">
  <section class="hero">
    <div class="wrap hero-grid">
     <div class="hero-main">
      <p class="label">{e(t['hero_label'])}</p>
      <h1>{t['h1']}</h1>
      <p class="lead">{e(t['lead'])}</p>
      <div class="ctas">
        <a class="btn" href="#work">{e(t['cta_work'])} {ICON['down']}</a>
        <a class="btn btn--line" href="https://t.me/{c['tg']}" target="_blank" rel="noopener">{e(t['cta_tg'])} {ICON['tg']}</a>
      </div>
      <ul class="facts">{facts}</ul>
     </div>
     <nav class="quick" aria-label="{t['quick']}">
      <p class="label">{e(t['quick'])}</p>
      <ol>{quick}</ol>
     </nav>
    </div>
  </section>

  <section class="sec" id="work" aria-labelledby="work-h">
    <div class="wrap">
      <div class="sec-head">
        <h2 id="work-h">{e(t['work_h'])}</h2>
        <p>{e(t['work_p'])}</p>
        <p class="keys-hint">{t['keys']}</p>
      </div>
      <ol class="tiles">{''.join(tiles)}
      </ol>
      <p class="honest">{e(t['honest'])}</p>
    </div>
  </section>

  <section class="sec" id="services" aria-labelledby="srv-h">
    <div class="wrap">
      <div class="sec-head">
        <h2 id="srv-h">{e(t['srv_h'])}</h2>
        <p>{e(t['srv_p'])}</p>
      </div>
      <ul class="services">{services}</ul>
    </div>
  </section>

  <section class="sec" id="process" aria-labelledby="proc-h">
    <div class="wrap">
      <div class="sec-head"><h2 id="proc-h">{e(t['proc_h'])}</h2><p>{e(t['proc_p'][0])}<b>{e(t['proc_p'][1])}</b>{e(t['proc_p'][2])}</p></div>
      <ol class="steps">{steps}</ol>
    </div>
  </section>

  <section class="sec" id="about" aria-labelledby="about-h">
    <div class="wrap">
      <div class="sec-head"><h2 id="about-h">{e(t['about_h'])}</h2></div>
      <div class="about">
        <div class="about-text">{about_p}</div>
        <dl>{about_dl}</dl>
      </div>
    </div>
  </section>

  <section class="contact" id="contact" aria-labelledby="c-h">
    <div class="wrap">
      <h2 id="c-h">{e(t['c_h'])}</h2>
      <p class="sub">{e(t['c_p'])}</p>
      <ul class="c-list">
        <li><a class="c-item c-item--tg" href="https://t.me/{c['tg']}" target="_blank" rel="noopener"><span class="c-ico">{ICON['tg']}</span><span class="c-txt"><small>{L['tg']}</small><b>@{c['tg']}</b></span></a></li>
        <li><div class="c-item c-item--mail"><a href="mailto:{c['mail']}"><span class="c-ico">{ICON['mail']}</span><span class="c-txt"><small>{L['mail']}</small><b>{c['mail']}</b></span></a><button class="c-copy" type="button" data-copy="{c['mail']}" data-done="{e(t['copied'])}" aria-label="{e(t['copy'])}" title="{e(t['copy'])}">{ICON['copy']}</button></div></li>
        <li><a class="c-item" href="tel:{c['phone']}"><span class="c-ico">{ICON['phone']}</span><span class="c-txt"><small>{L['phone']}</small><b>{c['phone_text']}</b></span></a></li>
        <li><a class="c-item" href="https://www.instagram.com/{c['ig']}/" target="_blank" rel="noopener"><span class="c-ico">{ICON['ig']}</span><span class="c-txt"><small>{L['ig']}</small><b>@{c['ig']}</b></span></a></li>
      </ul>
      <p class="c-meta">{e(t['c_meta'])}</p>
    </div>
  </section>
</main>

<footer class="foot">
  <div class="wrap"><p>{e(t['foot_l'])}</p><p>{e(t['foot_r'])}</p></div>
</footer>

<nav class="dock" aria-label="{'Quick contact' if code == 'en' else 'Швидкий зв’язок'}">
  <a href="https://t.me/{c['tg']}" target="_blank" rel="noopener">{ICON['tg']} Telegram</a>
  <a class="dock-ig" href="https://www.instagram.com/{c['ig']}/" target="_blank" rel="noopener">{ICON['ig']} Instagram</a>
</nav>
<div class="toast" role="status" aria-live="polite"></div>
<script>
// After a language switch, land on the same part of the page (set in hub.js).
// Fonts can still reflow the page, so it is re-applied when they and the page
// have loaded, unless the visitor has started scrolling by then.
(function () {{
  try {{
    var v = sessionStorage.getItem('mm-lang-pos');
    if (!v) return;
    sessionStorage.removeItem('mm-lang-pos');
    v = JSON.parse(v);
    var el = v.end ? null : document.querySelector(v.s);
    if (!el && !v.end) return;
    var moved = false;
    var stop = function () {{ moved = true; }};
    addEventListener('wheel', stop, {{ once: true, passive: true }});
    addEventListener('touchstart', stop, {{ once: true, passive: true }});
    addEventListener('keydown', stop, {{ once: true }});
    var go = function () {{
      if (moved) return;
      var y = v.end
        ? document.documentElement.scrollHeight
        : el.getBoundingClientRect().top + scrollY + (v.f != null ? v.f * el.offsetHeight : -v.o);
      scrollTo({{ top: y, behavior: 'instant' }});
    }};
    go();
    if (document.fonts) document.fonts.ready.then(go);
    addEventListener('load', go);
  }} catch (e) {{}}
}})();
</script>
<script src="{pre}hub/hub.js" type="module"></script>
</body>
</html>
'''


(ROOT / 'index.html').write_text(page('en'), encoding='utf-8')
(ROOT / 'uk').mkdir(exist_ok=True)
(ROOT / 'uk' / 'index.html').write_text(page('uk'), encoding='utf-8')
print('wrote index.html and uk/index.html')
