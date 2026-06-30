package com.medlink.controller;

import com.medlink.dto.OcrResponse;
import com.medlink.service.OcrService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/ocr")
@Tag(name = "OCR Operations", description = "Server-side Tesseract OCR extraction engine")
public class OcrController {

    @Autowired
    private OcrService ocrService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a medicine image to automatically extract and parse product metadata")
    public ResponseEntity<OcrResponse> uploadAndExtract(@RequestParam("image") MultipartFile file) {
        OcrResponse response = ocrService.processImage(file);
        return ResponseEntity.ok(response);
    }
}
