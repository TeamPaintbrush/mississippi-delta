"""Exercise the actual PC downloads through an isolated route with networking disabled."""
from pathlib import Path
from shutil import which
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[3]
with TemporaryDirectory() as temp, sync_playwright() as pw:
    for name in ('Deputy', 'Town'):
        with ZipFile(root / (name + '.zip')) as archive:
            assert archive.testzip() is None
            archive.extractall(Path(temp) / name)

    browser = pw.chromium.launch(executable_path=which('chromium') or which('google-chrome'),
                                 args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(offline=True, reduced_motion="reduce", viewport={'width': 1000, 'height': 680})
    page.set_default_timeout(45000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('requestfailed', lambda request: errors.append(request.url[:100]))
    base = 'http://localhost:3456/'
    files = {base + path.relative_to(temp).as_posix(): path for path in Path(temp).glob('*/*.html')}

    def serve(route):
        file = files.get(route.request.url.split('?')[0])
        if file:
            route.fulfill(path=file, content_type='text/html')
        else:
            route.abort()

    page.route('**/*', serve)
    page.goto(base + 'Deputy/Deputy.html')
    for name in ('After Dark', 'The Crossing', 'Golden Hour'):
        page.click('#next')
        assert page.inner_text('#place').lower() == name.lower()
    for panel in ('settings', 'credits', 'quit'):
        page.click('#' + panel)
        assert page.is_visible('#panel[open]')
        page.click('#back')
    page.click('#characters')
    for index, actor in enumerate(('deputy', 'investigator', 'deputy')):
        page.click(f'#cast a[href="#{actor}"]')
        page.wait_for_selector(f'#viewer[data-actor="{actor}"] #role:visible')
        page.wait_for_selector('#loading', state='hidden')
        assert actor in page.inner_text('#role').lower()
        if index == 2:
            assert page.input_value('#clip') == 'Run'
            assert page.input_value('#speed') == '0.5' or page.input_value('#speed') == '.5'
        else:
            assert page.input_value('#clip') == 'Idle'
            page.select_option('#clip', 'Run')
            page.click('#pause')
            page.fill('#timeline', '5')
            page.click('#side')
            page.click('#pause')
            if actor == 'deputy':
                page.select_option('#speed', '.5')
            else:
                page.click('#tools button:text("Flashlight")')
                page.click('#beam')
                page.select_option('#clip', 'Light walk')
        page.click('#return')
        print(actor, 'screen passed', flush=True)
    page.click('#picker a[href="#home"]')
    page.click('#townPreview')
    page.wait_for_selector('body[data-ready=true]')
    assert page.is_visible('#homeLink')
    page.click('#homeLink')
    page.wait_for_selector('#home:visible')
    page.goto(base + 'Town/Town.html')
    page.wait_for_selector('body[data-ready=true]')
    assert not page.is_visible('#homeLink')
    page.click('#enter')
    page.click('#environment summary')
    page.select_option('#quality', 'low')
    page.fill('#day', '80')
    page.check('#autoDay')
    page.keyboard.down('Shift')
    page.keyboard.down('d')
    page.wait_for_function("townStudy.getState().motion==='Run'")
    page.keyboard.up('d')
    page.keyboard.up('Shift')
    assert page.evaluate('townStudy.getState().night') >= .8
    page.keyboard.press('Escape')
    page.wait_for_selector('#pausePanel[open]')
    assert not page.is_visible('#leave')
    page.keyboard.press('Escape')
    page.wait_for_function('!townStudy.getState().paused')
    assert not errors, errors
    browser.close()
    print('Offline package navigation passed')
