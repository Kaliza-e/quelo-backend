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
            UserDetailsService userDetailsService
    ) {
        this.jwtUtil = jwtUtil;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String path = request.getServletPath();

        // =========================
        // SKIP AUTH ENDPOINTS
        // =========================
        // Note: Public endpoints are now handled in SecurityConfig
        // This filter only processes authenticated requests

        if (
                path.startsWith("/api/auth/")
                        || path.startsWith("/swagger-ui/")
                        || path.startsWith("/v3/api-docs")
                        || path.startsWith("/api/search")
                        || (path.startsWith("/api/buses") && request.getMethod().equals("GET"))
                        || (path.startsWith("/api/routes") && request.getMethod().equals("GET"))
                        || (path.startsWith("/api/schedules") && request.getMethod().equals("GET"))
                        || (path.startsWith("/api/tracking") && request.getMethod().equals("GET"))
        ) {

            filterChain.doFilter(request, response);
            return;
        }

        // =========================
        // GET TOKEN
        // =========================

        String header =
                request.getHeader("Authorization");

        if (
                header == null
                        || !header.startsWith("Bearer ")
        ) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Missing or invalid Authorization header\"}");
            return;
        }

        String token = header.substring(7);

        try {
            // Validate token and extract email
            String email =
                    jwtUtil.extractClaims(token).getSubject();

            // Check if token is expired
            if (jwtUtil.isTokenExpired(token)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("{\"error\": \"Token expired\"}");
                return;
            }

            // =========================
            // AUTHENTICATE USER
            // =========================

            if (
                    email != null
                            && SecurityContextHolder
                            .getContext()
                            .getAuthentication() == null
            ) {

                UserDetails userDetails =
                        userDetailsService
                                .loadUserByUsername(email);

                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(auth);
            }

            filterChain.doFilter(request, response);
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("{\"error\": \"Invalid or expired token\"}");
        }
    }
}