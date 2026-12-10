package com.example.employee_management.controller;
import jakarta.servlet.http.HttpServletRequest;
import com.example.employee_management.dto.LoginRequest;
import com.example.employee_management.dto.LoginResponse;
import com.example.employee_management.service.AuthService;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

//    @PostMapping("/login")
//    public LoginResponse login(@RequestBody LoginRequest request) {
//        return authService.login(request);
//    }
@PostMapping("/login")
public LoginResponse login(
        @RequestBody LoginRequest request,
        HttpServletRequest httpRequest) {
    return authService.login(request, httpRequest);
}
}