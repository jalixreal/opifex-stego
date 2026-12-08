<div align="center">

# OPİFEX STEGO

**PNG görsellerinin pikselleri içine parola korumalı gizli metin saklayan ve geri çıkaran LSB Steganografi CLI'ı**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Zero Deps](https://img.shields.io/badge/Dependencies-Zero-8B5CF6?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
[![Opifex](https://img.shields.io/badge/Web-opifex.com.tr-7C3AED?style=for-the-badge)](https://opifex.com.tr/)

</div>

---

## Önizleme

<div align="center">
  <img src="preview.svg" alt="OPİFEX STEGO Önizleme" width="100%" />
</div>

## Özellikler

- **LSB Piksel Gizleme:** PNG görüntüsünün en düşük anlamlı bitlerine metni göze görünmez şekilde yazar
- **Parola Koruması:** İsteğe bağlı parola ile SHA-256 anahtar akışı üzerinden şifrelenir
- **Sıfır Bağımlılık:** Saf Node.js zlib ve CRC32 ile gerçek PNG kodlama/çözme

## Kullanım

```bash
node opifex_stego.js hide girdi.png gizli.png "Gizli mesaj" [parola]
node opifex_stego.js reveal gizli.png [parola]
```

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.

---

<div align="center">

⚡ **[Opifex](https://opifex.com.tr/)** tarafından geliştirildi · **[opifex.com.tr](https://opifex.com.tr/)**

</div>
