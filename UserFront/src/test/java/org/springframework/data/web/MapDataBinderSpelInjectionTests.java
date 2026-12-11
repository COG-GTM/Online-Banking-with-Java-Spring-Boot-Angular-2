package org.springframework.data.web;

import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.Collections;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.MutablePropertyValues;
import org.springframework.format.support.DefaultFormattingConversionService;

/**
 * CVE-2018-1273: Spring Data's projection request binding (MapDataBinder) evaluated
 * request parameter names as SpEL with full type access.
 */
public class MapDataBinderSpelInjectionTests {

    private static final String MARKER = "userfront.cve-2018-1273";

    interface Payee {
        String getName();
    }

    @AfterEach
    public void clearMarker() {
        System.clearProperty(MARKER);
    }

    @Test
    public void requestParameterNameCannotRunSpelTypeReferences() {
        MapDataBinder binder = new MapDataBinder(Payee.class, new DefaultFormattingConversionService());
        String parameterName = "name[T(java.lang.System).setProperty('" + MARKER + "', 'pwned')]";

        try {
            binder.bind(new MutablePropertyValues(Collections.singletonMap(parameterName, "x")));
        } catch (RuntimeException rejected) {
            // a fixed binder may reject the parameter outright
        }

        assertNull(System.getProperty(MARKER));
    }
}
