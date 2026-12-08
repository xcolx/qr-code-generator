# QR code generator

A plain QR code generator: type text or a link and get a black-on-white QR
code that updates as you type. No ads, no tracking, no logos in the code.
Everything runs in the browser; the server only hands out static files.

**Use it at <https://qr.colinrueegg.com>.**

- Error correction level (low, medium, quartile, high)
- Adjustable border (quiet zone)
- Download as PNG (at least 1024 px, sharp edges) or SVG

The encoding is done by
[Project Nayuki's QR Code generator library](https://github.com/nayuki/QR-Code-generator),
copied unchanged into [`src/qrcodegen.ts`](src/qrcodegen.ts).

## Layout

- `src/index.html`, `src/style.css`, `src/app.js`: the page.
- `src/qrcodegen.ts`: the library, compiled to `qrcodegen.js` during the
  Docker build.
- `nginx.conf`: serves the files on port 8080.
- `Dockerfile`: compiles the library and builds the nginx image.

## Run it

```bash
docker build -t qr-code-generator .
docker run --rm -p 8080:8080 --read-only --tmpfs /tmp --cap-drop ALL qr-code-generator
```

Then open <http://localhost:8080>.

The image runs nginx as its unprivileged user (101) and works with a
read-only root filesystem as long as `/tmp` is writable. It only answers
`GET` and `HEAD` and sends a strict Content Security Policy.

## Updating the library

Copy the newest `typescript-javascript/qrcodegen.ts` from
[nayuki/QR-Code-generator](https://github.com/nayuki/QR-Code-generator) over
`src/qrcodegen.ts`, and update the commit in `LICENSE`.

## License

MIT, see [LICENSE](LICENSE).
