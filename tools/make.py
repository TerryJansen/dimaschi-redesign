import sys
from render import *
import os
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img') + '/'
which = sys.argv[1:] or ['all']
def want(k): return 'all' in which or k in which

if want('hero'):
    cv = Canvas(2400, 1300, 1.5, pool=(1200, 760, 620, 210, 1.0))
    leather_ring(cv, 1200, 640, 640, 0.40, 50, 'cognac')
    cv.finish(O + 'hero.webp', shadow_blur=30, shadow_off=(14, 46))
if want('macro'):
    for col in ('zwart', 'cognac', 'blauw'):
        cv = Canvas(2400, 1350, 1.4, pool=(1500, 700, 520, 300, 0.8))
        leather_ring(cv, 1520, 1210, 1500, 0.45, 125, col)
        cv.finish(O + f'macro-{col}.webp', shadow_blur=40, shadow_off=(20, 70))
if want('product'):
    for col in ('zwart', 'cognac', 'blauw'):
        cv = Canvas(1200, 1200, 1.5, pool=(600, 680, 300, 150, 0.9))
        leather_ring(cv, 600, 600, 420, 0.44, 36, col)
        cv.finish(O + f'product-{col}.webp')
    for st in ('onyx', 'tijgeroog', 'lava'):
        cv = Canvas(1200, 1200, 1.5, pool=(600, 680, 300, 150, 0.9))
        stone_ring(cv, 600, 600, 420, 0.44, 27, st)
        cv.finish(O + f'product-{st}.webp')
if want('clasp'):
    cv = Canvas(1200, 1200, 1.5, pool=(600, 640, 290, 230, 0.8))
    leather_ring(cv, 600, 600 - 1300 * 0.45, 1300, 0.45, 110, 'cognac')
    cv.finish(O + 'detail-clasp.webp', shadow_blur=34, shadow_off=(16, 56))
if want('braid'):
    cv = Canvas(900, 1200, 1.5, pool=(450, 640, 220, 280, 0.7))
    leather_ring(cv, 450 - 1400, 520, 1400, 0.45, 130, 'zwart', ornaments=False)
    cv.finish(O + 'detail-braid.webp', shadow_blur=34, shadow_off=(24, 30))
if want('tijger'):
    cv = Canvas(1600, 1000, 1.5, pool=(800, 560, 400, 200, 0.9))
    stone_ring(cv, 800, 500, 500, 0.42, 31, 'tijgeroog')
    cv.finish(O + 'stage-tijgeroog.webp')
if want('bead'):
    cv = Canvas(800, 800, 1.5, pool=(400, 460, 190, 160, 0.9))
    single_bead(cv, 400, 390, 290, 'tijgeroog', seed=21)
    cv.finish(O + 'bead.webp', shadow_blur=30, shadow_off=(10, 40))
if want('scene'):
    cv = Canvas(2400, 1350, 1.4, pool=(1150, 1000, 580, 160, 0.9))
    leather_ring(cv, 600, 860, 330, 0.42, 30, 'zwart')
    stone_ring(cv, 1340, 1010, 300, 0.42, 21, 'onyx')
    leather_ring(cv, 2000, 1110, 270, 0.42, 26, 'blauw')
    cv.finish(O + 'scene.webp', shadow_blur=26, shadow_off=(12, 40))
