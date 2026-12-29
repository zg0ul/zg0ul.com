import {
  Document,
  Page,
  Text,
  View,
  Link,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import resume from "@/content/resume.json";

Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 36,
    paddingVertical: 30,
    fontFamily: "Helvetica",
    fontSize: 9.4,
    lineHeight: 1.26,
    color: "#202725",
  },
  name: { fontWeight: 700, fontSize: 21, lineHeight: 1.2, textAlign: "center" },
  contact: { textAlign: "center", fontSize: 8.8, marginTop: 3 },
  link: { color: "#215b37" },
  heading: {
    fontWeight: 700,
    fontSize: 13,
    lineHeight: 1.2,
    color: "#215b37",
    marginTop: 8,
    marginBottom: 4,
    paddingBottom: 2,
    borderBottom: "0.6 solid #a0b3a8",
  },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  title: { fontWeight: 700, fontSize: 10.2, flexShrink: 1 },
  detail: { color: "#414e49", flexShrink: 1 },
  bullet: { flexDirection: "row", marginTop: 2, paddingLeft: 4, gap: 5 },
});

export function resumeDocument() {
  return (
    <Document title={resume.name + " – Résumé"} author={resume.name}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{resume.name}</Text>
        <Text style={styles.contact}>
          {resume.contact.map(({ label, url }, index) => (
            <Text key={label}>
              {index > 0 && "   |   "}
              {url ? (
                <Link src={url} style={styles.link}>
                  {label}
                </Link>
              ) : (
                label
              )}
            </Text>
          ))}
        </Text>
        <Text style={styles.heading}>Summary</Text>
        <Text>{resume.summary}</Text>
        <Text style={styles.heading}>Skills</Text>
        {resume.skills.map(({ label, detail }) => (
          <Text key={label} style={{ marginBottom: 2 }}>
            <Text style={{ fontWeight: 700 }}>{label}: </Text>
            {detail}
          </Text>
        ))}
        {resume.sections.map((section) => (
          <View key={section.title} break={section.title === "Projects"}>
            <Text style={styles.heading} minPresenceAhead={45}>
              {section.title}
            </Text>
            {section.entries.map((entry) => (
              <View key={entry.title} style={{ marginBottom: 6 }} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.title}>
                    {"url" in entry && entry.url ? (
                      <Link style={styles.link} src={entry.url}>
                        {entry.title}
                      </Link>
                    ) : (
                      entry.title
                    )}
                  </Text>
                  <Text>{entry.period}</Text>
                </View>
                <View style={styles.row}>
                  <Text style={styles.detail}>{entry.detail}</Text>
                  {"location" in entry && <Text>{entry.location}</Text>}
                </View>
                {entry.points.map((point) => (
                  <View key={point} style={styles.bullet}>
                    <Text>•</Text>
                    <Text style={{ flex: 1 }}>{point}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        ))}
      </Page>
    </Document>
  );
}
