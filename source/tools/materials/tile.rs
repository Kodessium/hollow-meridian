// SPDX-License-Identifier: MPL-2.0
//! Tiles of cloth and leather for Hollow Meridian, grown with Matsynth (https://github.com/xirtus/Matsynth, MPL-2.0).
//! Put it into Matsynth's `examples/` and run `cargo run --release --example tile -- OUTDIR`.
//! 1024 dots = 26 mm. `fabN_n.png`: slope over x and y, roughness. `fabN_h.png`: tone, 128 = as dyed.
use matsynth::cloth::{Bind, Cloth, Spot, cloth, look};
use matsynth::field::par_rows;
use matsynth::hide::{hide, skin};
const S: usize = 1024;
const W: f32 = 0.026;
fn lum(c: [f32; 3]) -> f32 { 0.25 * c[0] + 0.6 * c[1] + 0.15 * c[2] }
/// threads that go round the tile a whole number of times, in steps of the longest draft
fn even(mut c: Cloth) -> Cloth { for i in 0..2 { let n = (W / c.pitch[i] / 20.0).round().max(1.0) * 20.0; let p = W / n; c.yarn[i] *= p / c.pitch[i]; c.pitch[i] = p; } if c.wale > 0.0 { c.wale = W / (W / c.wale).round(); } c }
fn main() {
    let out = std::path::PathBuf::from(std::env::args().nth(1).expect("a folder"));
    let grey = [[0.30f32; 3], [0.30; 3], [0.46; 3]];
    let get = |n: &str| cloth(n).unwrap();
    let suit = Cloth { pitch: [0.00052, 0.00052], yarn: [0.00055, 0.00055], fibre: 0.000018, dye: [[0.27; 3], [0.33; 3], [0.55; 3]], ..get("wool twill") };
    let list: Vec<(usize, &str, Option<Cloth>, f32)> = vec![
        (0, "", Some(Cloth { pitch: [0.00048, 0.00052], yarn: [0.00042, 0.00045], dye: grey, ..get("linen") }), 0.74),
        (1, "", Some(Cloth { bind: Bind::Jean, pitch: [0.00065, 0.00086], yarn: [0.00070, 0.00074], dye: [[0.26; 3], [0.50; 3], [0.42; 3]], ..get("denim") }), 0.78),
        (2, "", Some(suit), 0.84), (3, "old leather", None, 0.0),
        (4, "", Some(Cloth { dye: [[0.30; 3], [0.22; 3], [0.50; 3]], ..get("felt") }), 0.92),
        (6, "smooth calf", None, 0.0),
        (7, "", Some(Cloth { dye: [[0.30; 3]; 3], ..get("silk satin") }), 0.36),
        (8, "", Some(Cloth { dye: [[0.30; 3], [0.24; 3], [0.36; 3]], ..get("velvet") }), 0.95),
        (9, "", Some(Cloth { dye: grey, ..get("canvas") }), 0.80),
        (10, "", Some(Cloth { dye: [[0.29; 3], [0.33; 3], [0.4; 3]], ..get("silk") }), 0.42),
        (11, "", Some(Cloth { dye: [[0.30; 3], [0.16; 3], [0.4; 3]], ..get("corduroy") }), 0.90),
    ];
    for (id, name, c, base) in list {
        let c = c.map(even);
        let px = W / S as f32;
        // slope x, slope y, roughness, tone, at a place in metres
        let at = |x: f32, y: f32| -> [f32; 4] {
            if let Some(c) = &c {
                let f = |x: f32, y: f32| look(c, &Spot { uv: [x, y], px, seed: 3, ..Default::default() });
                let l = f(x, y); let e = 0.6 * px;
                let (gx, gy) = ((f(x + e, y).height - f(x - e, y).height) / (2.0 * e), (f(x, y + e).height - f(x, y - e).height) / (2.0 * e));
                let r = base + 0.16 * (l.rough - 0.8).clamp(-1.0, 1.0);
                [gx, gy, r, lum(l.albedo) * (0.30 + 0.70 * l.open)]
            } else {
                let h = hide(name).unwrap(); let k = 1.0; let f = |x: f32, y: f32| skin(&h, [x * k, y * k, 0.37], 5, px, 0.25);
                let l = f(x, y); let e = 0.6 * px;
                [(f(x + e, y).height - f(x - e, y).height) / (2.0 * e), (f(x, y + e).height - f(x, y - e).height) / (2.0 * e), l.rough, 0.3 * l.tone]
            }
        };
        let mut img = vec![[0.0f32; 4]; S * S];
        par_rows(&mut img, S, |y, line| for (x, o) in line.iter_mut().enumerate() {
            let b = 0.12 * W; let ss = |t: f32| { let t = t.clamp(0.0, 1.0); t * t * (3.0 - 2.0 * t) };
            let mut sum = [0.0f32; 4];
            for (dx, dy) in [(0.25f32, 0.25f32), (0.75, 0.75), (0.75, 0.25), (0.25, 0.75)] {
                let (u, v) = ((x as f32 + dx) * px, (y as f32 + dy) * px); let (tx, ty) = (ss(u / b), ss(v / b));
                for (ox, wx) in [(0.0, tx), (W, 1.0 - tx)] { for (oy, wy) in [(0.0, ty), (W, 1.0 - ty)] { let w = wx * wy * 0.25; if w <= 0.0 { continue; } let l = at(u + ox, v + oy); (0..4).for_each(|i| sum[i] += w * l[i]); } }
            }
            *o = sum;
        });
        let mean = img.iter().map(|p| p[3]).sum::<f32>() / (S * S) as f32;
        let slope = (img.iter().map(|p| p[0] * p[0] + p[1] * p[1]).sum::<f32>() / (S * S) as f32).sqrt();
        let (mut n, mut h) = (image::RgbImage::new(S as u32, S as u32), image::GrayImage::new(S as u32, S as u32));
        for (i, p) in img.iter().enumerate() {
            let l = 1.0 / (1.0 + p[0] * p[0] + p[1] * p[1]).sqrt(); let q = |v: f32| (v.clamp(0.0, 1.0) * 255.0 + 0.5) as u8; let (x, y) = ((i % S) as u32, (i / S) as u32);
            n.put_pixel(x, y, image::Rgb([q(0.5 - 0.5 * p[0] * l), q(0.5 - 0.5 * p[1] * l), q(p[2])]));
            h.put_pixel(x, y, image::Luma([q(((p[3] / mean) - 0.25) / 1.5)]));
        }
        n.save(out.join(format!("fab{id}_n.png"))).unwrap(); h.save(out.join(format!("fab{id}_h.png"))).unwrap();
        println!("fab{id} mean {mean:.3} slope {slope:.2}");
    }
}
