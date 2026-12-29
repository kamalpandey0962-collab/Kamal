package com.achatlite.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val RoyalPurple = Color(0xFF6D28D9)
private val DeepPurple = Color(0xFF3B0764)
private val SoftLavender = Color(0xFFFAF9FC)

private val AchatColorScheme = lightColorScheme(
    primary = RoyalPurple,
    onPrimary = Color.White,
    background = SoftLavender,
    surface = Color.White,
    onSurface = Color(0xFF1E1433)
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = AchatColorScheme) {
                AchatLiteHomeScreen()
            }
        }
    }
}

@Composable
fun AchatLiteHomeScreen() {
    var lang by remember { mutableStateOf("en") }
    val isHindi = lang == "hi"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SoftLavender)
            .padding(20.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Achat Lite v1.02.01",
                fontSize = 22.sp,
                fontWeight = FontWeight.ExtraBold,
                color = DeepPurple
            )
            OutlinedButton(onClick = { lang = if (isHindi) "en" else "hi" }) {
                Text(if (isHindi) "English" else "हिन्दी")
            }
        }

        Spacer(Modifier.height(16.dp))

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    brush = Brush.linearGradient(listOf(DeepPurple, RoyalPurple)),
                    shape = RoundedCornerShape(24.dp)
                )
                .padding(24.dp)
        ) {
            Column {
                Text(
                    text = if (isHindi) "लाइव वॉइस रूम · ट्रुथ एंड डेयर" else "Live Voice Rooms · Truth & Dare",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = if (isHindi) "ओपन रूम: कोई किक-आउट या म्यूट नहीं।" else "Open Room Policy: No kick-out & no mute anywhere.",
                    fontSize = 13.sp,
                    color = Color(0xFFDDD6FE)
                )
            }
        }

        Spacer(Modifier.height(20.dp))

        Text(
            text = if (isHindi) "मुख्य सुविधाएं" else "Connected Modules",
            fontSize = 16.sp,
            fontWeight = FontWeight.Bold,
            color = Color(0xFF1E1433)
        )
        Spacer(Modifier.height(8.dp))
        listOf(
            if (isHindi) "मोबाइल OTP और Google लॉगिन" else "Mobile + OTP & Google Login",
            if (isHindi) "पब्लिक और प्राइवेट वॉइस रूम (4/6/8 सीटें)" else "Public & Private Voice Rooms (4/6/8 seats)",
            if (isHindi) "कॉइन वॉलेट, VIP, गिफ्ट एनिमेशन" else "Coin Wallet, VIP Tiers & Gift Animations",
            if (isHindi) "मुफ्त ऑफिशियल बैज आवेदन" else "Free Official Badge Application",
            if (isHindi) "पूर्ण एडमिन पैनल (नो किक · नो म्यूट)" else "Full Admin Panel (No Kick · No Mute)"
        ).forEach { label ->
            Surface(
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                shape = RoundedCornerShape(14.dp),
                color = Color.White
            ) {
                Text(
                    text = label,
                    modifier = Modifier.padding(14.dp),
                    fontSize = 14.sp,
                    color = Color(0xFF3B2E58)
                )
            }
        }
    }
}
