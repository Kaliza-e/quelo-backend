package com.example.movia_backend.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.common.BitMatrix;

import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.util.Base64;

@Service
public class QRService {

    public String generateQR(String data) {

        try {

            QRCodeWriter qrCodeWriter =
                    new QRCodeWriter();

            BitMatrix bitMatrix =
                    qrCodeWriter.encode(
                            data,
                            BarcodeFormat.QR_CODE,
                            300,
                            300
                    );

            BufferedImage image =
                    new BufferedImage(
                            300,
                            300,
                            BufferedImage.TYPE_INT_RGB
                    );

            for (int x = 0; x < 300; x++) {

                for (int y = 0; y < 300; y++) {

                    image.setRGB(
                            x,
                            y,
                            bitMatrix.get(x, y)
                                    ? 0x000000
                                    : 0xFFFFFF
                    );
                }
            }

            ByteArrayOutputStream outputStream =
                    new ByteArrayOutputStream();

            ImageIO.write(
                    image,
                    "png",
                    outputStream
            );

            return Base64.getEncoder()
                    .encodeToString(
                            outputStream.toByteArray()
                    );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Failed to generate QR code"
            );
        }
    }
}