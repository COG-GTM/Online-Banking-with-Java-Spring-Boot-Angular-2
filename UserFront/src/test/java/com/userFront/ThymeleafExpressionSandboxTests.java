package com.userFront;

import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.boot.autoconfigure.thymeleaf.ThymeleafAutoConfiguration;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.SpringProperties;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

/**
 * CVE-2023-38286 / CVE-2026-40478: Thymeleaf expressions must not reach static JDK or
 * Spring classes, including through whitespace between {@code T} and {@code (} and through
 * {@code org.springframework.core} (blocked since 3.1.4).
 */
public class ThymeleafExpressionSandboxTests {

    private static final String MARKER = "userfront.thymeleaf-sandbox";

    private static AnnotationConfigApplicationContext applicationContext;

    private static TemplateEngine templateEngine;

    @BeforeAll
    public static void startThymeleaf() {
        applicationContext = new AnnotationConfigApplicationContext(ThymeleafAutoConfiguration.class);
        templateEngine = applicationContext.getBean(TemplateEngine.class);
    }

    @AfterAll
    public static void stopThymeleaf() {
        applicationContext.close();
    }

    @AfterEach
    public void clearMarker() {
        System.clearProperty(MARKER);
        SpringProperties.setProperty(MARKER, null);
    }

    @Test
    public void probeTemplateEvaluatesExpressions() {
        Context context = new Context();
        context.setVariable("expression", "'probe-' + 'ok'");

        assertTrue(templateEngine.process("expression-probe", context).contains("probe-ok"));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "T(java.lang.System).setProperty('" + MARKER + "','pwned')",
            "T (java.lang.System).setProperty('" + MARKER + "','pwned')",
            "T\t(java.lang.System).setProperty('" + MARKER + "','pwned')",
            "T\n(java.lang.System).setProperty('" + MARKER + "','pwned')",
            "T(org.springframework.util.ReflectionUtils).invokeMethod("
                    + "T(org.springframework.util.ReflectionUtils).findMethod("
                    + "T(org.springframework.util.ClassUtils).forName('java.lang.System', null),"
                    + " 'setProperty', T(org.springframework.util.ClassUtils).forName('java.lang.String', null),"
                    + " T(org.springframework.util.ClassUtils).forName('java.lang.String', null)),"
                    + " null, '" + MARKER + "', 'pwned')"
    })
    public void templateExpressionCannotCallStaticClasses(String expression) {
        process(expression);

        assertNull(System.getProperty(MARKER));
    }

    @Test
    public void templateExpressionCannotCallSpringCoreStatics() {
        process("T(org.springframework.core.SpringProperties).setProperty('" + MARKER + "','pwned')");

        assertNull(SpringProperties.getProperty(MARKER));
    }

    private void process(String expression) {
        Context context = new Context();
        context.setVariable("expression", expression);

        try {
            templateEngine.process("expression-probe", context);
        } catch (RuntimeException rejected) {
            // the sandbox rejects the expression
        }
    }
}
