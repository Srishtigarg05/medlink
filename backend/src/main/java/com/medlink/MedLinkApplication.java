package com.medlink;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
public class MedLinkApplication {
    public static void main(String[] args) {
        SpringApplication.run(MedLinkApplication.class, args);
    }
}
