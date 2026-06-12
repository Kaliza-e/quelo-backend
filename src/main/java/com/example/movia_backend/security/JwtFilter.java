package com.example.movia_backend.security;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtFilter extends OncePerRequestFilter {

        private final JwtUtil jwtUtil;
        private final UserDetailsService userDetailsService;

        public JwtFilter(
                        JwtUtil jwtUtil,
                        UserDetailsService userDetailsService) {
                this.jwtUtil = jwtUtil;
                this.userDetailsService = userDetailsService;
        }

        @Override
        protected void doFilterInternal(
                        HttpServletRequest request,
                        HttpServletResponse response,
                        FilterChain filterChain) throws ServletException, IOException {

                String path = request.getServletPath();
                System.out.println("JwtFilter - Path: " + path + ", Method: " + request.getMethod());

                // =========================
                // SKIP AUTH ENDPOINTS
                // =========================

                if (path.startsWith("/api/auth/")
                                || path.startsWith("/swagger-ui/")
                                || path.equals("/swagger-ui.html")
                                || path.startsWith("/v3/api-docs")
                                || path.startsWith("/api/search")
                                || path.startsWith("/api/admin/") // TEMPORARY
                                || (path.startsWith("/api/buses") && request.getMethod().equals("GET"))
                                || (path.startsWith("/api/routes") && request.getMethod().equals("GET"))
                                || (path.startsWith("/api/schedules") && request.getMethod().equals("GET"))
                                || (path.startsWith("/api/schedules") && request.getMethod().equals("POST"))
                                || (path.startsWith("/api/schedules") && request.getMethod().equals("PUT"))
                                || (path.startsWith("/api/tracking") && request.getMethod().equals("GET"))) {
                        System.out.println("JwtFilter - Skipping auth for this path");
                        filterChain.doFilter(request, response);
                        return;
                }

                // =========================
                // GET TOKEN
                // =========================

                String header = request.getHeader("Authorization");
                System.out.println("JwtFilter - Auth header: "
                                + (header != null ? header.substring(0, Math.min(50, header.length())) : "null"));

                if (header == null || !header.startsWith("Bearer ")) {
                        System.out.println("JwtFilter - Missing or invalid Authorization header");
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                        response.getWriter().write("{\"error\": \"Missing or invalid Authorization header\"}");
                        return;
                }

                String token = header.substring(7);
                System.out.println("JwtFilter - Token extracted");

                try {
                        // Validate token and extract email
                        var claims = jwtUtil.extractClaims(token);
                        String email = claims.getSubject();
                        String role = claims.get("role", String.class);
                        System.out.println("JwtFilter - Token email: " + email + ", Role: " + role);

                        // Check if token is expired
                        if (jwtUtil.isTokenExpired(token)) {
                                System.out.println("JwtFilter - Token expired");
                                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                                response.getWriter().write("{\"error\": \"Token expired\"}");
                                return;
                        }

                        // =========================
                        // AUTHENTICATE USER
                        // =========================

                        if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                                System.out.println("JwtFilter - Loading user details");
                                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                                System.out.println("JwtFilter - User loaded: " + userDetails.getUsername()
                                                + ", Authorities: " + userDetails.getAuthorities());

                                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                                                userDetails,
                                                null,
                                                userDetails.getAuthorities());

                                SecurityContextHolder.getContext().setAuthentication(auth);
                                System.out.println("JwtFilter - Authentication set in SecurityContext");
                        }

                        filterChain.doFilter(request, response);
                } catch (Exception e) {
                        System.out.println("JwtFilter - Exception: " + e.getMessage());
                        e.printStackTrace();
                        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                        response.getWriter().write("{\"error\": \"Invalid or expired token: " + e.getMessage() + "\"}");
                }
        }
}