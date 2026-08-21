// substrings are continous
// left and right pointers
// moving left
// left, lastseen[current] + 1)


static int LongestSubstring(string s)
{

    Dictionary<char, int> lastseen = new Dictionary<char, int>();
    int left = 0;
    int maxLength = 0;

    for (int right = 0; right < s.Length; right++)
    {
        char current = s[right];

        if (lastseen.ContainsKey(current))
        {
            left = Math.Max(left, lastseen[current] + 1);
        }

        lastseen[current] = right;

        int currentLength = right - left + 1;

        maxLength = Math.Max(maxLength, currentLength);
    }



    return maxLength;
}

Console.WriteLine(LongestSubstring("bbbbbb"));
Console.WriteLine(LongestSubstring("abcabcbb"));
Console.WriteLine(LongestSubstring("pwwkew"));
Console.WriteLine(LongestSubstring(""));
Console.WriteLine(LongestSubstring("abcabcbbabcabcbb"));


// Handles all edge cases



