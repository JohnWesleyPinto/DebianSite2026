package sistema_checkin_debianday.sistema_checkin_debianday.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@Slf4j
public class RateLimitingFilter extends OncePerRequestFilter {

    private final Map<String, RequestBucket> ipBuckets = new ConcurrentHashMap<>();

    private static final int MAX_FORGOT_PASSWORD_PER_MINUTE = 5;
    private static final int MAX_LOGIN_PER_MINUTE = 15;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        String path = request.getRequestURI();
        if (path.startsWith("/api/auth/forgot-password") || path.startsWith("/api/auth/login")) {
            String clientIp = getClientIp(request);
            String bucketKey = clientIp + ":" + path;

            long currentTime = System.currentTimeMillis();
            RequestBucket bucket = ipBuckets.computeIfAbsent(bucketKey, k -> new RequestBucket(currentTime));

            synchronized (bucket) {
                if (currentTime - bucket.startTime > 60000) {
                    bucket.startTime = currentTime;
                    bucket.count.set(0);
                }

                int limit = path.startsWith("/api/auth/forgot-password") ? MAX_FORGOT_PASSWORD_PER_MINUTE : MAX_LOGIN_PER_MINUTE;
                if (bucket.count.incrementAndGet() > limit) {
                    log.warn("[RateLimitingFilter] Limite de requisições excedido para IP: {} no endpoint: {}", clientIp, path);
                    response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                    response.setContentType("application/json;charset=UTF-8");
                    response.getWriter().write("{\"error\": \"Muitas solicitações detectadas. Aguarde 1 minuto antes de tentar novamente.\"}");
                    return;
                }
            }
        }

        filterChain.doFilter(request, response);
    }

    private String getClientIp(HttpServletRequest request) {
        String xfHeader = request.getHeader("X-Forwarded-For");
        if (xfHeader == null || xfHeader.isBlank()) {
            return request.getRemoteAddr();
        }
        return xfHeader.split(",")[0].trim();
    }

    private static class RequestBucket {
        long startTime;
        final AtomicInteger count = new AtomicInteger(0);

        RequestBucket(long startTime) {
            this.startTime = startTime;
        }
    }
}
