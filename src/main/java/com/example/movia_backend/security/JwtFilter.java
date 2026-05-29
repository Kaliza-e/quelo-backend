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

        if (
                path.startsWith("/api/auth/")
                        || path.startsWith("/swagger-ui/")
                        || path.startsWith("/v3/api-docs")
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

            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring(7);

        String email =
                jwtUtil.extractClaims(token).getSubject();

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
    }
}