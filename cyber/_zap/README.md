# Source of the ZAP lab

The pages are in `docs/`. [Zensical](https://zensical.org/) builds them into `../zap`, which GitHub Pages
serves at https://mrkazawa.github.io/cyber/zap/. Do not edit `../zap` by hand: the next build overwrites it.

After a change, run this in the `cyber` folder (PowerShell, Mac or Linux), then commit `_zap` and `zap` together:

```
docker run --rm -v "${PWD}/_zap:/docs" -v "${PWD}/zap:/docs/site" zensical/zensical:0.1.7 build --clean --strict
```

Deleted or renamed a page? Delete the `zap` folder before you build, because old pages are not removed.
