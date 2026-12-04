"""Productbeelden voor het lichte ontwerp (indeling naar Rano): licht steengrijs voor producten,
warm donker voor hero, verhaal en tegels."""
import os, sys
from render import *
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img') + '/'
CARD = (243, 242, 240)   # #f3f2f0
SOFT = (236, 233, 229)   # #ece9e5
DARK = (29, 28, 26)      # #1d1c1a
which = sys.argv[1:] or ['all']
def want(k): return 'all' in which or k in which

if want('hero'):
    cv = Canvas(2400, 1300, 1.4, pool=(1560, 760, 640, 220, 1.1), bg=DARK)
    leather_ring(cv, 1560, 620, 600, 0.40, 50, 'cognac')
    cv.finish(O + 'hero.webp', shadow_blur=30, shadow_off=(14, 46))
if want('story'):
    cv = Canvas(2400, 1350, 1.4, pool=(1200, 700, 600, 300, 0.7), bg=DARK)
    leather_ring(cv, 1200, 1250, 1500, 0.45, 125, 'zwart')
    cv.finish(O + 'story.webp', shadow_blur=40, shadow_off=(20, 70))
if want('show'):
    for col in ('zwart', 'cognac', 'blauw'):
        cv = Canvas(1200, 1500, 1.5, bg=CARD)
        leather_ring(cv, 600, 760, 440, 0.44, 38, col)
        cv.finish(O + f'show-{col}.webp', shadow_k=0.45)
    cv = Canvas(1200, 1500, 1.5, bg=CARD)
    leather_ring(cv, 600, 760 - 1500 * 0.45, 1500, 0.45, 130, 'cognac')
    cv.finish(O + 'show-detail.webp', shadow_k=0.45, shadow_blur=34, shadow_off=(16, 56))
if want('card'):
    for col in ('zwart', 'cognac', 'blauw'):
        cv = Canvas(1000, 1250, 1.5, bg=CARD)
        leather_ring(cv, 500, 640, 360, 0.44, 31, col)
        cv.finish(O + f'card-{col}.webp', shadow_k=0.45)
    for st in ('onyx', 'tijgeroog', 'lava'):
        cv = Canvas(1000, 1250, 1.5, bg=CARD)
        stone_ring(cv, 500, 640, 360, 0.44, 23, st)
        cv.finish(O + f'card-{st}.webp', shadow_k=0.45)
if want('details'):
    cv = Canvas(1000, 1150, 1.5, bg=SOFT)
    leather_ring(cv, 1000 + 300, 600, 1300, 0.45, 125, 'cognac', ornaments=False)
    cv.finish(O + 'det-braid.webp', shadow_k=0.45, shadow_blur=30, shadow_off=(24, 30))
    cv = Canvas(1000, 800, 1.5, bg=SOFT)
    leather_ring(cv, 500, 420 - 1200 * 0.45, 1200, 0.45, 100, 'zwart')
    cv.finish(O + 'det-clasp.webp', shadow_k=0.45, shadow_blur=30, shadow_off=(16, 50))
    cv = Canvas(1000, 800, 1.5, bg=SOFT)
    single_bead(cv, 500, 390, 250, 'tijgeroog', seed=21)
    cv.finish(O + 'det-bead.webp', shadow_k=0.45, shadow_blur=26, shadow_off=(10, 36))
if want('tiles'):
    cv = Canvas(1000, 1080, 1.5, pool=(500, 470, 300, 180, 1.0), bg=DARK)
    leather_ring(cv, 500, 400, 330, 0.44, 29, 'zwart')
    cv.finish(O + 'tile-leer.webp')
    cv = Canvas(1000, 1080, 1.5, pool=(500, 470, 300, 180, 1.0), bg=DARK)
    stone_ring(cv, 500, 400, 330, 0.44, 21, 'tijgeroog')
    cv.finish(O + 'tile-steen.webp')
if want('visit'):
    cv = Canvas(1200, 1500, 1.5, bg=SOFT)
    leather_ring(cv, 470, 420, 300, 0.42, 27, 'blauw')
    stone_ring(cv, 760, 820, 280, 0.42, 19, 'onyx')
    leather_ring(cv, 450, 1200, 300, 0.42, 27, 'cognac')
    cv.finish(O + 'visit.webp', shadow_k=0.45, shadow_blur=22, shadow_off=(10, 34))
